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

@router.get(
    "/google",
    summary="Google 로그인",
    description="""
Google OAuth 인증 페이지로 리다이렉트합니다.

**사용 방법**

AJAX(fetch/axios)로 호출하지 말고, 브라우저를 직접 이동시켜야 합니다.

```js
window.location.href = '/api/v1/auth/google'
// 또는
<a href="/api/v1/auth/google">Google로 로그인</a>
```

인증 완료 후 Google이 `/api/v1/auth/google/callback`을 자동 호출하고,
서버는 프론트엔드의 `/auth/callback`으로 최종 리다이렉트합니다.
""",
    response_class=RedirectResponse,
    status_code=302,
)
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


@router.get(
    "/google/callback",
    summary="Google OAuth 콜백 (직접 호출 금지)",
    description="""
Google 인증 완료 후 Google이 자동으로 호출하는 엔드포인트입니다. **프론트에서 직접 호출하지 마세요.**

처리 완료 후 `{FRONTEND_URL}/auth/callback`으로 리다이렉트하며,
access_token과 refresh_token을 httpOnly 쿠키로 설정합니다.

**에러 처리**

리다이렉트 URL에 `error` 쿼리 파라미터가 붙어 올 수 있습니다.
프론트의 `/auth/callback` 페이지에서 이를 처리해 주세요.
""",
    response_class=RedirectResponse,
    status_code=302,
    responses={
        400: {"description": "잘못된 state 또는 OAuth 인증 실패"},
    },
)
async def google_callback(
    redis: Redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db),
    code: str | None = None,
    state: str | None = None,
    error: str | None = None,
) -> RedirectResponse:
    if error or not code or not state:
        return RedirectResponse(
            f"{settings.FRONTEND_URL}/auth/callback?error={error or 'OAUTH_FAILED'}"
        )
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

@router.get(
    "/kakao",
    summary="카카오 로그인",
    description="""
카카오 OAuth 인증 페이지로 리다이렉트합니다.

**사용 방법**

AJAX로 호출하지 말고, 브라우저를 직접 이동시켜야 합니다.

```js
window.location.href = '/api/v1/auth/kakao'
```

인증 완료 후 카카오가 `/api/v1/auth/kakao/callback`을 자동 호출하고,
서버는 프론트엔드의 `/auth/callback`으로 최종 리다이렉트합니다.
""",
    response_class=RedirectResponse,
    status_code=302,
)
async def kakao_login(redis: Redis = Depends(get_redis)) -> RedirectResponse:
    state = await generate_oauth_state(redis)
    params = {
        "client_id": settings.KAKAO_CLIENT_ID,
        "redirect_uri": settings.KAKAO_REDIRECT_URI,
        "response_type": "code",
        "scope": "profile_nickname profile_image",
        "state": state,
    }
    return RedirectResponse("https://kauth.kakao.com/oauth/authorize?" + urlencode(params))


@router.get(
    "/kakao/callback",
    summary="카카오 OAuth 콜백 (직접 호출 금지)",
    description="""
카카오 인증 완료 후 카카오가 자동으로 호출하는 엔드포인트입니다. **프론트에서 직접 호출하지 마세요.**

처리 완료 후 `{FRONTEND_URL}/auth/callback`으로 리다이렉트하며,
access_token과 refresh_token을 httpOnly 쿠키로 설정합니다.
""",
    response_class=RedirectResponse,
    status_code=302,
    responses={
        400: {"description": "잘못된 state 또는 OAuth 인증 실패"},
    },
)
async def kakao_callback(
    redis: Redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db),
    code: str | None = None,
    state: str | None = None,
    error: str | None = None,
) -> RedirectResponse:
    if error or not code or not state:
        return RedirectResponse(
            f"{settings.FRONTEND_URL}/auth/callback?error={error or 'OAUTH_FAILED'}"
        )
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
    kakao_id = str(user_info.get("id", ""))
    email = kakao_account.get("email") or f"{kakao_id}@kakao.com"

    user = await get_or_create_user(
        db,
        email=email,
        name=properties.get("nickname", ""),
        profile_image=properties.get("profile_image"),
        provider="kakao",
        provider_id=kakao_id,
    )

    access_token = create_access_token(str(user.id))
    refresh_token = create_refresh_token(str(user.id))

    response = RedirectResponse(f"{settings.FRONTEND_URL}/auth/callback")
    set_auth_cookies(response, access_token, refresh_token)
    return response


# ── Token 관리 ───────────────────────────────────────────────────────────────

@router.post(
    "/refresh",
    summary="액세스 토큰 갱신",
    description="""
refresh_token 쿠키를 이용해 만료된 access_token을 새로 발급합니다.

**언제 호출하나요?**

API 요청 중 `401 UNAUTHORIZED`가 오면 이 엔드포인트를 호출한 뒤 원래 요청을 재시도하세요.
refresh_token도 함께 교체됩니다(Refresh Token Rotation).

**보안 주의**

refresh_token을 재사용하면 `TOKEN_REUSE_DETECTED` 에러와 함께 해당 계정의 모든 세션이 차단됩니다.
정상적인 사용에서는 발생하지 않으므로, 이 에러가 발생하면 사용자에게 재로그인을 안내하세요.
""",
    responses={
        200: {"description": "토큰 갱신 성공. 새 쿠키가 자동 설정됩니다."},
        401: {"description": "refresh_token 없음, 만료, 또는 재사용 감지"},
    },
)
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


@router.post(
    "/logout",
    summary="로그아웃",
    description="""
로그인 상태를 해제하고 쿠키를 삭제합니다.

현재 refresh_token을 블랙리스트에 등록해 재사용을 차단합니다.
로그아웃 후에는 저장된 상태(장바구니, 임시 저장 등)를 초기화하세요.
""",
    responses={
        200: {"description": "로그아웃 성공. 쿠키가 삭제됩니다."},
        401: {"description": "로그인 상태가 아님"},
    },
)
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
                    pass

    response = JSONResponse({"message": "로그아웃되었습니다."})
    clear_auth_cookies(response)
    return response


# ── 내 정보 ──────────────────────────────────────────────────────────────────

@router.get(
    "/me",
    summary="내 정보 조회",
    description="""
현재 로그인한 사용자의 정보를 반환합니다.

로그인 여부 확인, 권한(role) 확인, 프로필 표시 등에 활용하세요.

**role 값**

- `PARTICIPANT` : 일반 참가자 (기본값)
- `OPERATOR` : 운영진. 공지사항 작성·수정·삭제 가능.
""",
    response_model=UserResponse,
    responses={
        200: {"description": "현재 로그인한 사용자 정보"},
        401: {"description": "로그인하지 않은 상태"},
    },
)
async def me(current_user: User = Depends(get_current_user)) -> User:
    return current_user
