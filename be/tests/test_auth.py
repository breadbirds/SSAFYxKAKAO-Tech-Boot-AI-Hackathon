"""
Step 7 검증: auth 라우터 + auth_service
"""
import uuid
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from httpx import ASGITransport, AsyncClient

from app.core.security import create_access_token, create_refresh_token, verify_token
from app.db.redis import get_redis
from app.db.session import get_db
from app.main import app

_USER_ID = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"


# ── 공통 픽스처 ─────────────────────────────────────────────────────────────

@pytest.fixture
def mock_user():
    u = MagicMock()
    u.id = uuid.UUID(_USER_ID)
    u.email = "test@example.com"
    u.name = "테스트"
    u.profile_image = None
    u.role = "PARTICIPANT"
    u.is_active = True
    return u


@pytest.fixture
def participant_cookies(mock_user):
    """유효한 access_token + refresh_token 쿠키 딕셔너리."""
    return {
        "access_token": create_access_token(str(mock_user.id)),
        "refresh_token": create_refresh_token(str(mock_user.id)),
    }


# ── 테스트 클라이언트 헬퍼 ──────────────────────────────────────────────────

def _override_db(mock_user):
    db = AsyncMock()
    db.get.return_value = mock_user

    # select(User) 체인 모킹
    result_mock = MagicMock()
    result_mock.scalar_one_or_none.return_value = mock_user
    db.execute = AsyncMock(return_value=result_mock)
    db.flush = AsyncMock()
    db.add = MagicMock()
    return db


def _override_redis_factory(fake_redis):
    async def _dep():
        return fake_redis
    return _dep


# ══════════════════════════════════════════════════════════════════════════════
# 1. OAuth 리다이렉트
# ══════════════════════════════════════════════════════════════════════════════

class TestOAuthRedirect:
    async def test_google_redirect_contains_state(self, fake_redis):
        app.dependency_overrides[get_redis] = _override_redis_factory(fake_redis)
        try:
            async with AsyncClient(
                transport=ASGITransport(app=app),
                base_url="http://test",
                follow_redirects=False,
            ) as client:
                r = await client.get("/api/v1/auth/google")

            assert r.status_code in (302, 307)
            location = r.headers["location"]
            assert "accounts.google.com" in location
            assert "state=" in location
            assert "openid" in location
        finally:
            app.dependency_overrides.clear()

    async def test_kakao_redirect_contains_state(self, fake_redis):
        app.dependency_overrides[get_redis] = _override_redis_factory(fake_redis)
        try:
            async with AsyncClient(
                transport=ASGITransport(app=app),
                base_url="http://test",
                follow_redirects=False,
            ) as client:
                r = await client.get("/api/v1/auth/kakao")

            assert r.status_code in (302, 307)
            location = r.headers["location"]
            assert "kauth.kakao.com" in location
            assert "state=" in location
        finally:
            app.dependency_overrides.clear()

    async def test_state_stored_in_redis(self, fake_redis):
        """리다이렉트 후 state가 Redis에 5분 TTL로 저장된다."""
        app.dependency_overrides[get_redis] = _override_redis_factory(fake_redis)
        try:
            async with AsyncClient(
                transport=ASGITransport(app=app),
                base_url="http://test",
                follow_redirects=False,
            ) as client:
                r = await client.get("/api/v1/auth/google")

            location = r.headers["location"]
            state = dict(p.split("=") for p in location.split("?")[1].split("&"))["state"]
            stored = await fake_redis.get(f"oauth:state:{state}")
            assert stored == "1"
            ttl = await fake_redis.ttl(f"oauth:state:{state}")
            assert 0 < ttl <= 300
        finally:
            app.dependency_overrides.clear()


# ══════════════════════════════════════════════════════════════════════════════
# 2. OAuth 콜백
# ══════════════════════════════════════════════════════════════════════════════

class TestOAuthCallback:
    async def test_invalid_state_returns_400(self, fake_redis, mock_user):
        app.dependency_overrides[get_redis] = _override_redis_factory(fake_redis)
        app.dependency_overrides[get_db] = lambda: _override_db(mock_user)
        try:
            async with AsyncClient(
                transport=ASGITransport(app=app),
                base_url="http://test",
                follow_redirects=False,
            ) as client:
                r = await client.get("/api/v1/auth/google/callback?code=abc&state=invalid")

            assert r.status_code == 400
            assert r.json()["detail"]["code"] == "INVALID_STATE"
        finally:
            app.dependency_overrides.clear()

    async def test_google_callback_sets_httponly_cookies(self, fake_redis, mock_user):
        """유효한 state + 모킹된 OAuth → httpOnly 쿠키 2개 설정 + 프론트 리다이렉트."""
        await fake_redis.setex("oauth:state:valid-state", 300, "1")
        app.dependency_overrides[get_redis] = _override_redis_factory(fake_redis)
        app.dependency_overrides[get_db] = lambda: _override_db(mock_user)

        google_token = {"access_token": "goog-access"}
        google_user = {
            "sub": "google-123",
            "email": "test@example.com",
            "name": "테스트",
            "picture": None,
        }

        try:
            with (
                patch("app.api.v1.auth.exchange_google_token", AsyncMock(return_value=google_token)),
                patch("app.api.v1.auth.get_google_user_info", AsyncMock(return_value=google_user)),
            ):
                async with AsyncClient(
                    transport=ASGITransport(app=app),
                    base_url="http://test",
                    follow_redirects=False,
                ) as client:
                    r = await client.get("/api/v1/auth/google/callback?code=authcode&state=valid-state")

            assert r.status_code in (302, 307)
            cookies = [v for k, v in r.headers.items() if k.lower() == "set-cookie"]
            access_c = next(c for c in cookies if "access_token" in c)
            refresh_c = next(c for c in cookies if "refresh_token" in c)

            assert "httponly" in access_c.lower()
            assert "secure" in access_c.lower()
            assert "httponly" in refresh_c.lower()
            # 상태가 소진되어 재사용 불가
            assert await fake_redis.get("oauth:state:valid-state") is None
        finally:
            app.dependency_overrides.clear()

    async def test_kakao_callback_sets_cookies(self, fake_redis, mock_user):
        await fake_redis.setex("oauth:state:kakao-state", 300, "1")
        app.dependency_overrides[get_redis] = _override_redis_factory(fake_redis)
        app.dependency_overrides[get_db] = lambda: _override_db(mock_user)

        kakao_token = {"access_token": "kakao-access"}
        kakao_user = {
            "id": 999,
            "kakao_account": {"email": "test@kakao.com"},
            "properties": {"nickname": "카카오유저", "profile_image": None},
        }

        try:
            with (
                patch("app.api.v1.auth.exchange_kakao_token", AsyncMock(return_value=kakao_token)),
                patch("app.api.v1.auth.get_kakao_user_info", AsyncMock(return_value=kakao_user)),
            ):
                async with AsyncClient(
                    transport=ASGITransport(app=app),
                    base_url="http://test",
                    follow_redirects=False,
                ) as client:
                    r = await client.get("/api/v1/auth/kakao/callback?code=authcode&state=kakao-state")

            assert r.status_code in (302, 307)
            cookies = [v for k, v in r.headers.items() if k.lower() == "set-cookie"]
            assert any("access_token" in c for c in cookies)
            assert any("refresh_token" in c for c in cookies)
        finally:
            app.dependency_overrides.clear()


# ══════════════════════════════════════════════════════════════════════════════
# 3. Refresh Token Rotation (HTTP 레이어)
# ══════════════════════════════════════════════════════════════════════════════

class TestRefreshEndpoint:
    async def test_refresh_success(self, fake_redis, mock_user):
        old_refresh = create_refresh_token(_USER_ID)
        app.dependency_overrides[get_redis] = _override_redis_factory(fake_redis)
        app.dependency_overrides[get_db] = lambda: _override_db(mock_user)

        try:
            async with AsyncClient(
                transport=ASGITransport(app=app), base_url="http://test"
            ) as client:
                client.cookies.set("refresh_token", old_refresh)
                r = await client.post("/api/v1/auth/refresh")

            assert r.status_code == 200
            cookies = [v for k, v in r.headers.items() if k.lower() == "set-cookie"]
            assert any("access_token" in c for c in cookies)
            assert any("refresh_token" in c for c in cookies)

            # 구 토큰이 블랙리스트에 등록됐는지 확인
            assert await fake_redis.get(f"blacklist:token:{old_refresh}") == "1"
        finally:
            app.dependency_overrides.clear()

    async def test_refresh_no_cookie_401(self, fake_redis, mock_user):
        app.dependency_overrides[get_redis] = _override_redis_factory(fake_redis)
        app.dependency_overrides[get_db] = lambda: _override_db(mock_user)

        try:
            async with AsyncClient(
                transport=ASGITransport(app=app), base_url="http://test"
            ) as client:
                r = await client.post("/api/v1/auth/refresh")

            assert r.status_code == 401
        finally:
            app.dependency_overrides.clear()

    async def test_refresh_reuse_detected_401(self, fake_redis, mock_user):
        refresh_token = create_refresh_token(_USER_ID)
        await fake_redis.setex(f"blacklist:token:{refresh_token}", 3600, "1")

        app.dependency_overrides[get_redis] = _override_redis_factory(fake_redis)
        app.dependency_overrides[get_db] = lambda: _override_db(mock_user)

        try:
            async with AsyncClient(
                transport=ASGITransport(app=app), base_url="http://test"
            ) as client:
                client.cookies.set("refresh_token", refresh_token)
                r = await client.post("/api/v1/auth/refresh")

            assert r.status_code == 401
            assert r.json()["detail"]["code"] == "TOKEN_REUSE_DETECTED"
            # 유저 전체 세션 블랙리스트 확인
            assert await fake_redis.get(f"blacklist:user:{_USER_ID}") == "1"
        finally:
            app.dependency_overrides.clear()

    async def test_refresh_user_blocked_401(self, fake_redis, mock_user):
        refresh_token = create_refresh_token(_USER_ID)
        await fake_redis.setex(f"blacklist:user:{_USER_ID}", 3600, "1")

        app.dependency_overrides[get_redis] = _override_redis_factory(fake_redis)
        app.dependency_overrides[get_db] = lambda: _override_db(mock_user)

        try:
            async with AsyncClient(
                transport=ASGITransport(app=app), base_url="http://test"
            ) as client:
                client.cookies.set("refresh_token", refresh_token)
                r = await client.post("/api/v1/auth/refresh")

            assert r.status_code == 401
            assert r.json()["detail"]["code"] == "UNAUTHORIZED"
        finally:
            app.dependency_overrides.clear()


# ══════════════════════════════════════════════════════════════════════════════
# 4. Logout
# ══════════════════════════════════════════════════════════════════════════════

class TestLogout:
    async def test_logout_clears_cookies(self, fake_redis, mock_user, participant_cookies):
        app.dependency_overrides[get_redis] = _override_redis_factory(fake_redis)
        app.dependency_overrides[get_db] = lambda: _override_db(mock_user)

        try:
            async with AsyncClient(
                transport=ASGITransport(app=app), base_url="http://test"
            ) as client:
                client.cookies.set("access_token", participant_cookies["access_token"])
                client.cookies.set("refresh_token", participant_cookies["refresh_token"])
                r = await client.post("/api/v1/auth/logout")

            assert r.status_code == 200
            # Set-Cookie로 쿠키 삭제 확인 (max-age=0 또는 expires=과거)
            cookies = [v for k, v in r.headers.items() if k.lower() == "set-cookie"]
            assert any("access_token" in c for c in cookies)
            assert any("refresh_token" in c for c in cookies)
        finally:
            app.dependency_overrides.clear()

    async def test_logout_blacklists_refresh_token(self, fake_redis, mock_user, participant_cookies):
        app.dependency_overrides[get_redis] = _override_redis_factory(fake_redis)
        app.dependency_overrides[get_db] = lambda: _override_db(mock_user)

        try:
            async with AsyncClient(
                transport=ASGITransport(app=app), base_url="http://test"
            ) as client:
                client.cookies.set("access_token", participant_cookies["access_token"])
                client.cookies.set("refresh_token", participant_cookies["refresh_token"])
                await client.post("/api/v1/auth/logout")

            blacklisted = await fake_redis.get(
                f"blacklist:token:{participant_cookies['refresh_token']}"
            )
            assert blacklisted == "1"
        finally:
            app.dependency_overrides.clear()

    async def test_logout_without_login_401(self):
        async with AsyncClient(
            transport=ASGITransport(app=app), base_url="http://test"
        ) as client:
            r = await client.post("/api/v1/auth/logout")
        assert r.status_code == 401


# ══════════════════════════════════════════════════════════════════════════════
# 5. GET /me
# ══════════════════════════════════════════════════════════════════════════════

class TestMe:
    async def test_me_returns_user_info(self, fake_redis, mock_user, participant_cookies):
        app.dependency_overrides[get_redis] = _override_redis_factory(fake_redis)
        app.dependency_overrides[get_db] = lambda: _override_db(mock_user)

        try:
            async with AsyncClient(
                transport=ASGITransport(app=app), base_url="http://test"
            ) as client:
                client.cookies.set("access_token", participant_cookies["access_token"])
                r = await client.get("/api/v1/auth/me")

            assert r.status_code == 200
            body = r.json()
            assert body["id"] == _USER_ID
            assert body["email"] == mock_user.email
            assert body["role"] == mock_user.role
        finally:
            app.dependency_overrides.clear()

    async def test_me_expired_token_401(self, monkeypatch, fake_redis, mock_user):
        import app.core.security as sec
        real_time = __import__("time").time
        fake_t = MagicMock(time=lambda: real_time() - 99999)
        monkeypatch.setattr(sec, "time", fake_t)
        expired_token = create_access_token(_USER_ID)
        monkeypatch.undo()

        app.dependency_overrides[get_redis] = _override_redis_factory(fake_redis)
        app.dependency_overrides[get_db] = lambda: _override_db(mock_user)

        try:
            async with AsyncClient(
                transport=ASGITransport(app=app), base_url="http://test"
            ) as client:
                client.cookies.set("access_token", expired_token)
                r = await client.get("/api/v1/auth/me")

            assert r.status_code == 401
        finally:
            app.dependency_overrides.clear()

    async def test_me_no_token_401(self):
        async with AsyncClient(
            transport=ASGITransport(app=app), base_url="http://test"
        ) as client:
            r = await client.get("/api/v1/auth/me")
        assert r.status_code == 401
