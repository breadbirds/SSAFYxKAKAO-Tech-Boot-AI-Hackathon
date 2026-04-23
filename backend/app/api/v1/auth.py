import time
from urllib.parse import urlencode

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import JSONResponse, RedirectResponse
from redis.asyncio import Redis
from redis.exceptions import RedisError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.dependencies import get_current_user, rotate_refresh_token
from app.core.security import (
    clear_auth_cookies,
    create_access_token,
    create_refresh_token,
    set_auth_cookies,
    verify_token,
)
from app.db.redis import get_redis
from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import UserResponse
from app.services.auth_service import (
    exchange_google_token,
    exchange_kakao_token,
    generate_oauth_state,
    get_google_user_info,
    get_kakao_user_info,
    get_or_create_user,
    verify_oauth_state,
)

router = APIRouter(tags=["auth"])


# ── Google OAuth ────────────────────────────────────────────────────────────

@router.get("/google")
async def google_login(redis: Redis = Depends(get_redis)) -> RedirectResponse:
    state = await generate_oauth_state(redis)
    params = {
        "client_id": settings.GOOGLE_CLIENT_ID,
        "redirect_uri": settings.GOOGLE_REDIRECT_URI,
        "response_type": "code",
        "scope": "openid email profile",
        "state": state,
        "access_type": "offline",
    }
    return RedirectResponse("https://accounts.google.com/o/oauth2/v2/auth?" + urlencode(params))


@router.get("/google/callback")
async def google_callback(
    code: str,
    state: str,
    redis: Redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db),
) -> RedirectResponse:
    await verify_oauth_state(redis, state)

    try:
        token_data = await exchange_google_token(code)
        user_info = await get_google_user_info(token_data["access_token"])
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            400,
            detail={"code": "OAUTH_FAILED", "message": "OAuth 인증에 실패했습니다."},
        )

    user = await get_or_create_user(
        db,
        email=user_info.get("email", ""),
        name=user_info.get("name", ""),
        profile_image=user_info.get("picture"),
        provider="google",
        provider_id=user_info.get("sub", ""),
    )

    access_token = create_access_token(str(user.id))
    refresh_token = create_refresh_token(str(user.id))

    response = RedirectResponse(f"{settings.FRONTEND_URL}/auth/callback")
    set_auth_cookies(response, access_token, refresh_token)
    return response


# ── Kakao OAuth ─────────────────────────────────────────────────────────────

@router.get("/kakao")
async def kakao_login(redis: Redis = Depends(get_redis)) -> RedirectResponse:
    state = await generate_oauth_state(redis)
    params = {
        "client_id": settings.KAKAO_CLIENT_ID,
        "redirect_uri": settings.KAKAO_REDIRECT_URI,
        "response_type": "code",
        "scope": "profile_nickname profile_image account_email",
        "state": state,
    }
    return RedirectResponse("https://kauth.kakao.com/oauth/authorize?" + urlencode(params))


@router.get("/kakao/callback")
async def kakao_callback(
    code: str,
    state: str,
    redis: Redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db),
) -> RedirectResponse:
    await verify_oauth_state(redis, state)

    try:
        token_data = await exchange_kakao_token(code)
        user_info = await get_kakao_user_info(token_data["access_token"])
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            400,
            detail={"code": "OAUTH_FAILED", "message": "OAuth 인증에 실패했습니다."},
        )

    kakao_account = user_info.get("kakao_account", {})
    properties = user_info.get("properties", {})

    user = await get_or_create_user(
        db,
        email=kakao_account.get("email", ""),
        name=properties.get("nickname", ""),
        profile_image=properties.get("profile_image"),
        provider="kakao",
        provider_id=str(user_info.get("id", "")),
    )

    access_token = create_access_token(str(user.id))
    refresh_token = create_refresh_token(str(user.id))

    response = RedirectResponse(f"{settings.FRONTEND_URL}/auth/callback")
    set_auth_cookies(response, access_token, refresh_token)
    return response


# ── Token 관리 ───────────────────────────────────────────────────────────────

@router.post("/refresh")
async def refresh_token_endpoint(
    request: Request,
    redis: Redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db),
) -> JSONResponse:
    old_refresh = request.cookies.get("refresh_token")
    if not old_refresh:
        raise HTTPException(
            401,
            detail={"code": "UNAUTHORIZED", "message": "로그인이 필요합니다."},
        )

    access_token, new_refresh = await rotate_refresh_token(old_refresh, redis, db)

    response = JSONResponse({"message": "토큰이 갱신되었습니다."})
    set_auth_cookies(response, access_token, new_refresh)
    return response


@router.post("/logout")
async def logout(
    request: Request,
    redis: Redis = Depends(get_redis),
    current_user: User = Depends(get_current_user),
) -> JSONResponse:
    refresh_token = request.cookies.get("refresh_token")

    if refresh_token:
        payload = verify_token(refresh_token, token_type="refresh")
        if payload:
            remaining_ttl = payload["exp"] - int(time.time())
            if remaining_ttl > 0:
                try:
                    await redis.setex(
                        f"blacklist:token:{refresh_token}", remaining_ttl, "1"
                    )
                except RedisError:
                    pass  # 최선 노력; 쿠키는 항상 삭제

    response = JSONResponse({"message": "로그아웃되었습니다."})
    clear_auth_cookies(response)
    return response


# ── 내 정보 ──────────────────────────────────────────────────────────────────

@router.get("/me", response_model=UserResponse)
async def me(current_user: User = Depends(get_current_user)) -> User:
    return current_user
