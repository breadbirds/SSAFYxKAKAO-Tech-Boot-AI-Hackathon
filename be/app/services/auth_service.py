import secrets

import httpx
from fastapi import HTTPException
from redis.asyncio import Redis
from redis.exceptions import RedisError
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.user import User


async def generate_oauth_state(redis: Redis) -> str:
    state = secrets.token_urlsafe(32)
    try:
        await redis.setex(f"oauth:state:{state}", 300, "1")
    except RedisError:
        raise HTTPException(
            503,
            detail={"code": "SERVICE_UNAVAILABLE", "message": "일시적으로 사용할 수 없습니다."},
        )
    return state


async def verify_oauth_state(redis: Redis, state: str) -> None:
    """state 검증 후 Redis에서 즉시 삭제 (1회용)."""
    try:
        valid = await redis.get(f"oauth:state:{state}")
        if not valid:
            raise HTTPException(
                400,
                detail={"code": "INVALID_STATE", "message": "유효하지 않은 state입니다."},
            )
        await redis.delete(f"oauth:state:{state}")
    except RedisError:
        raise HTTPException(
            503,
            detail={"code": "SERVICE_UNAVAILABLE", "message": "일시적으로 사용할 수 없습니다."},
        )


async def get_or_create_user(
    db: AsyncSession,
    *,
    email: str,
    name: str,
    profile_image: str | None,
    provider: str,
    provider_id: str,
) -> User:
    stmt = select(User).where(
        User.provider == provider,
        User.provider_id == provider_id,
    )
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()

    if user:
        user.name = name
        user.profile_image = profile_image
        # 이메일 화이트리스트 승격만 반영 (강등 자동화 안 함)
        if email in settings.operator_emails_set and user.role != "OPERATOR":
            user.role = "OPERATOR"
        await db.flush()
    else:
        role = "OPERATOR" if email in settings.operator_emails_set else "PARTICIPANT"
        user = User(
            email=email,
            name=name,
            profile_image=profile_image,
            provider=provider,
            provider_id=provider_id,
            role=role,
        )
        db.add(user)
        await db.flush()

    return user


async def exchange_google_token(code: str) -> dict:
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            "https://oauth2.googleapis.com/token",
            data={
                "code": code,
                "client_id": settings.GOOGLE_CLIENT_ID,
                "client_secret": settings.GOOGLE_CLIENT_SECRET,
                "redirect_uri": settings.GOOGLE_REDIRECT_URI,
                "grant_type": "authorization_code",
            },
        )
        resp.raise_for_status()
        return resp.json()


async def get_google_user_info(access_token: str) -> dict:
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        resp.raise_for_status()
        return resp.json()


async def exchange_kakao_token(code: str) -> dict:
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            "https://kauth.kakao.com/oauth/token",
            data={
                "code": code,
                "client_id": settings.KAKAO_CLIENT_ID,
                "client_secret": settings.KAKAO_CLIENT_SECRET,
                "redirect_uri": settings.KAKAO_REDIRECT_URI,
                "grant_type": "authorization_code",
            },
        )
        resp.raise_for_status()
        return resp.json()


async def get_kakao_user_info(access_token: str) -> dict:
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            "https://kapi.kakao.com/v2/user/me",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        resp.raise_for_status()
        return resp.json()
