import time
import uuid
from collections.abc import AsyncGenerator

from fastapi import Depends, HTTPException, Request
from redis.asyncio import Redis
from redis.exceptions import RedisError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.security import verify_token, create_access_token, create_refresh_token
from app.db.redis import get_redis
from app.db.session import get_db
from app.models.user import User

from loguru import logger


# ── DB / Redis 의존성 재노출 (라우터에서 단일 import) ──────────────────────────

async def db_dep(session: AsyncSession = Depends(get_db)) -> AsyncGenerator[AsyncSession, None]:
    yield session


async def redis_dep() -> Redis:
    return await get_redis()


# ── 인증 의존성 ────────────────────────────────────────────────────────────────

async def get_current_user(
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> User:
    token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(401, detail={"code": "UNAUTHORIZED", "message": "로그인이 필요합니다."})

    payload = verify_token(token, token_type="access")
    if not payload:
        raise HTTPException(401, detail={"code": "UNAUTHORIZED", "message": "유효하지 않은 토큰입니다."})

    user = await db.get(User, uuid.UUID(payload["sub"]))
    if not user or not user.is_active:
        raise HTTPException(401, detail={"code": "UNAUTHORIZED", "message": "유효하지 않은 토큰입니다."})

    return user


async def require_operator(
    current_user: User = Depends(get_current_user),
) -> User:
    if current_user.role != "OPERATOR":
        raise HTTPException(403, detail={"code": "FORBIDDEN", "message": "운영자 권한이 필요합니다."})
    return current_user


# ── Refresh Token Rotation ─────────────────────────────────────────────────────

async def rotate_refresh_token(
    old_refresh_token: str,
    redis: Redis,
    db: AsyncSession,
) -> tuple[str, str]:
    """
    RTR(Refresh Token Rotation) 핵심 로직.

    흐름:
      1. 서명·만료 검증
      2. user-level 블랙리스트 확인 (로그아웃된 전체 세션)
      3. token-level 블랙리스트 확인
         → 이미 등록된 토큰 재사용 → 탈취 의심 → user 전체 세션 무효화
      4. 이전 refresh token을 남은 TTL 동안 블랙리스트 등록
      5. 새 access / refresh token 발급
    """
    payload = verify_token(old_refresh_token, token_type="refresh")
    if not payload:
        raise HTTPException(
            401,
            detail={"code": "INVALID_TOKEN", "message": "유효하지 않은 토큰입니다."},
        )

    user_id: str = payload["sub"]

    # ── Redis 조회 (장애 시 503) ──────────────────────────────────────────────
    try:
        user_blocked = await redis.get(f"blacklist:user:{user_id}")
        token_blacklisted = await redis.get(f"blacklist:token:{old_refresh_token}")
    except RedisError:
        raise HTTPException(
            503,
            detail={"code": "SERVICE_UNAVAILABLE", "message": "일시적으로 사용할 수 없습니다."},
        )

    if user_blocked:
        raise HTTPException(
            401,
            detail={"code": "UNAUTHORIZED", "message": "세션이 만료되었습니다."},
        )

    if token_blacklisted:
        # ── 탈취 의심: 해당 유저의 모든 세션 즉시 무효화 ────────────────────
        try:
            ttl = settings.REFRESH_TOKEN_EXPIRE_DAYS * 86400
            await redis.setex(f"blacklist:user:{user_id}", ttl, "1")
        except RedisError:
            pass  # 최선 노력; 이미 401 반환
        logger.warning(
            f'{{"event":"token_reuse_detected","user_id":"{user_id}"}}'
        )
        raise HTTPException(
            401,
            detail={"code": "TOKEN_REUSE_DETECTED", "message": "토큰 재사용이 감지되었습니다."},
        )

    # ── 사용자 실존 확인 ────────────────────────────────────────────────────────
    user = await db.get(User, uuid.UUID(user_id))
    if not user or not user.is_active:
        raise HTTPException(
            401,
            detail={"code": "UNAUTHORIZED", "message": "유효하지 않은 사용자입니다."},
        )

    # ── 이전 토큰 블랙리스트 등록 (남은 TTL 동안) ─────────────────────────────
    remaining_ttl = payload["exp"] - int(time.time())
    if remaining_ttl > 0:
        try:
            await redis.setex(
                f"blacklist:token:{old_refresh_token}", remaining_ttl, "1"
            )
        except RedisError:
            # 블랙리스트 등록 실패 → 503 (중복 사용 방지 우선)
            raise HTTPException(
                503,
                detail={"code": "SERVICE_UNAVAILABLE", "message": "일시적으로 사용할 수 없습니다."},
            )

    return create_access_token(user_id), create_refresh_token(user_id)
