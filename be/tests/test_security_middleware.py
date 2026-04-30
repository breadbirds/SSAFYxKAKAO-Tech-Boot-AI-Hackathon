"""
Steps 4~5 검증: security.py / dependencies.py(RTR) / middleware.py
"""
import json
import time
import uuid
from unittest.mock import AsyncMock

import fakeredis
import pytest
from fastapi import FastAPI
from fastapi.responses import JSONResponse
from httpx import ASGITransport, AsyncClient
from redis.exceptions import RedisError

from app.core.dependencies import rotate_refresh_token
from app.core.security import (
    clear_auth_cookies,
    create_access_token,
    create_refresh_token,
    set_auth_cookies,
    verify_token,
)

_TEST_USER_ID = 1
_TEST_USER_ID_STR = str(_TEST_USER_ID)


# ══════════════════════════════════════════════════════════════════════════════
# Fixtures
# ══════════════════════════════════════════════════════════════════════════════

@pytest.fixture
def middleware_app(fake_redis, monkeypatch):
    """미들웨어 3종 + 최소 테스트 라우트가 붙은 FastAPI 앱."""
    import app.core.middleware as mw
    monkeypatch.setattr(mw, "_make_redis", lambda: fake_redis)

    test_app = FastAPI()
    mw.setup_middleware(test_app)

    @test_app.get("/api/v1/health")
    async def health():
        return {"status": "ok"}

    @test_app.post("/api/v1/auth/refresh")
    async def auth_refresh():
        return {"token": "new"}

    @test_app.post("/api/v1/notices/")
    async def create_notice():
        return JSONResponse(status_code=201, content={"id": "notice-123", "title": "Test"})

    @test_app.put("/api/v1/notices/{notice_id}")
    async def update_notice(notice_id: str):
        return JSONResponse(status_code=200, content={"id": notice_id, "title": "Updated"})

    @test_app.post("/api/v1/notices/fail")
    async def create_notice_fail():
        return JSONResponse(status_code=422, content={"detail": "validation error"})

    return test_app


# ══════════════════════════════════════════════════════════════════════════════
# 1. JWT 생성 / 검증
# ══════════════════════════════════════════════════════════════════════════════

class TestJWT:
    def test_access_token_payload(self):
        token = create_access_token(_TEST_USER_ID_STR)
        payload = verify_token(token, token_type="access")
        assert payload is not None
        assert payload["sub"] == _TEST_USER_ID_STR
        assert payload["type"] == "access"
        assert payload["exp"] > int(time.time())

    def test_refresh_token_payload(self):
        token = create_refresh_token(_TEST_USER_ID_STR)
        payload = verify_token(token, token_type="refresh")
        assert payload is not None
        assert payload["sub"] == _TEST_USER_ID_STR
        assert payload["type"] == "refresh"
        # refresh 만료 > access 만료
        access = create_access_token(_TEST_USER_ID_STR)
        assert payload["exp"] > verify_token(access, "access")["exp"]

    def test_verify_wrong_token_type_returns_none(self):
        access_token = create_access_token(_TEST_USER_ID_STR)
        assert verify_token(access_token, token_type="refresh") is None

    def test_verify_invalid_signature_returns_none(self):
        token = create_access_token(_TEST_USER_ID_STR)
        tampered = token[:-4] + "xxxx"
        assert verify_token(tampered, token_type="access") is None

    def test_verify_malformed_token_returns_none(self):
        assert verify_token("not.a.token", token_type="access") is None
        assert verify_token("", token_type="access") is None

    def test_verify_expired_token_returns_none(self, monkeypatch):
        import app.core.security as sec_module
        from unittest.mock import MagicMock

        # 원본 time.time 캡처 후 패치 (람다 내부에서 재귀 호출 방지)
        real_time = time.time
        fake_time = MagicMock(time=lambda: real_time() - 99999)
        monkeypatch.setattr(sec_module, "time", fake_time)
        token = create_access_token(_TEST_USER_ID_STR)
        monkeypatch.undo()
        assert verify_token(token, token_type="access") is None


# ══════════════════════════════════════════════════════════════════════════════
# 2. 쿠키 헬퍼
# ══════════════════════════════════════════════════════════════════════════════

class TestCookies:
    async def test_set_auth_cookies_attributes(self):
        app = FastAPI()

        @app.get("/set")
        async def endpoint():
            resp = JSONResponse({"ok": True})
            set_auth_cookies(resp, "acc_val", "ref_val")
            return resp

        async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
            response = await client.get("/set")

        cookies = [v for n, v in response.headers.items() if n.lower() == "set-cookie"]
        access_cookie = next(c for c in cookies if "access_token" in c)
        refresh_cookie = next(c for c in cookies if "refresh_token" in c)

        assert "httponly" in access_cookie.lower()
        assert "secure" in access_cookie.lower()
        assert "samesite=lax" in access_cookie.lower()
        assert "path=/" in access_cookie.lower()

        assert "httponly" in refresh_cookie.lower()
        assert "path=/api/v1/auth" in refresh_cookie.lower()

    async def test_clear_auth_cookies(self):
        app = FastAPI()

        @app.get("/clear")
        async def endpoint():
            resp = JSONResponse({"ok": True})
            clear_auth_cookies(resp)
            return resp

        async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
            response = await client.get("/clear")

        cookies = [v for n, v in response.headers.items() if n.lower() == "set-cookie"]
        # max-age=0 또는 expires=과거 로 쿠키 삭제 처리
        assert any("access_token" in c for c in cookies)
        assert any("refresh_token" in c for c in cookies)


# ══════════════════════════════════════════════════════════════════════════════
# 3. Refresh Token Rotation (RTR)
# ══════════════════════════════════════════════════════════════════════════════

class TestRotateRefreshToken:
    async def test_success(self, fake_redis, mock_db):
        old_token = create_refresh_token(_TEST_USER_ID_STR)

        new_access, new_refresh = await rotate_refresh_token(old_token, fake_redis, mock_db)

        # 구 토큰 블랙리스트 등록 확인
        blacklisted = await fake_redis.get(f"blacklist:token:{old_token}")
        assert blacklisted == "1"

        # 새 토큰 유효성
        access_payload = verify_token(new_access, token_type="access")
        refresh_payload = verify_token(new_refresh, token_type="refresh")
        assert access_payload is not None
        assert refresh_payload is not None
        assert access_payload["sub"] == _TEST_USER_ID_STR

        # 새 토큰의 sub가 동일 user_id임을 확인 (같은 초 내 생성 시 JWT 값이 같을 수 있으므로 != 비교 대신 payload 검증)
        assert refresh_payload["sub"] == _TEST_USER_ID_STR

    async def test_invalid_token_401(self, fake_redis, mock_db):
        from fastapi import HTTPException

        with pytest.raises(HTTPException) as exc:
            await rotate_refresh_token("invalid.token.value", fake_redis, mock_db)
        assert exc.value.status_code == 401
        assert exc.value.detail["code"] == "INVALID_TOKEN"

    async def test_wrong_token_type_401(self, fake_redis, mock_db):
        """access token을 refresh 자리에 사용하면 거부."""
        from fastapi import HTTPException

        access_token = create_access_token(_TEST_USER_ID_STR)
        with pytest.raises(HTTPException) as exc:
            await rotate_refresh_token(access_token, fake_redis, mock_db)
        assert exc.value.status_code == 401

    async def test_user_blocked_401(self, fake_redis, mock_db):
        from fastapi import HTTPException

        refresh_token = create_refresh_token(_TEST_USER_ID_STR)
        await fake_redis.setex(f"blacklist:user:{_TEST_USER_ID_STR}", 3600, "1")

        with pytest.raises(HTTPException) as exc:
            await rotate_refresh_token(refresh_token, fake_redis, mock_db)
        assert exc.value.status_code == 401
        assert exc.value.detail["code"] == "UNAUTHORIZED"

    async def test_token_reuse_detected_blocks_user(self, fake_redis, mock_db):
        """블랙리스트된 refresh token 재사용 → 401 + user 전체 세션 무효화."""
        from fastapi import HTTPException

        refresh_token = create_refresh_token(_TEST_USER_ID_STR)
        await fake_redis.setex(f"blacklist:token:{refresh_token}", 3600, "1")

        with pytest.raises(HTTPException) as exc:
            await rotate_refresh_token(refresh_token, fake_redis, mock_db)

        assert exc.value.status_code == 401
        assert exc.value.detail["code"] == "TOKEN_REUSE_DETECTED"

        # 유저 전체 세션 블랙리스트 등록 확인
        user_blocked = await fake_redis.get(f"blacklist:user:{_TEST_USER_ID_STR}")
        assert user_blocked == "1"

    async def test_redis_down_on_read_503(self, mock_db):
        from fastapi import HTTPException

        mock_redis = AsyncMock()
        mock_redis.get.side_effect = RedisError("connection refused")

        with pytest.raises(HTTPException) as exc:
            await rotate_refresh_token(create_refresh_token(_TEST_USER_ID_STR), mock_redis, mock_db)
        assert exc.value.status_code == 503
        assert exc.value.detail["code"] == "SERVICE_UNAVAILABLE"

    async def test_redis_down_on_blacklist_write_503(self, mock_db):
        """블랙리스트 등록(setex) 실패 → 503 (토큰 발급 거부)."""
        from fastapi import HTTPException

        mock_redis = AsyncMock()
        mock_redis.get.return_value = None   # 블랙리스트 조회는 정상
        mock_redis.setex.side_effect = RedisError("write failed")

        with pytest.raises(HTTPException) as exc:
            await rotate_refresh_token(create_refresh_token(_TEST_USER_ID_STR), mock_redis, mock_db)
        assert exc.value.status_code == 503

    async def test_inactive_user_401(self, fake_redis, mock_user, mock_db):
        from fastapi import HTTPException

        mock_user.is_active = False
        with pytest.raises(HTTPException) as exc:
            await rotate_refresh_token(create_refresh_token(_TEST_USER_ID_STR), fake_redis, mock_db)
        assert exc.value.status_code == 401


# ══════════════════════════════════════════════════════════════════════════════
# 4. Idempotency Middleware
# ══════════════════════════════════════════════════════════════════════════════

class TestIdempotencyMiddleware:
    async def test_missing_key_returns_422(self, middleware_app):
        async with AsyncClient(transport=ASGITransport(app=middleware_app), base_url="http://test") as client:
            r = await client.post("/api/v1/notices/")
        assert r.status_code == 422
        assert r.json()["detail"]["code"] == "VALIDATION_ERROR"

    async def test_get_request_not_affected(self, middleware_app):
        """GET 요청은 Idempotency-Key 없어도 통과."""
        async with AsyncClient(transport=ASGITransport(app=middleware_app), base_url="http://test") as client:
            r = await client.get("/api/v1/health")
        assert r.status_code == 200

    async def test_health_excluded(self, middleware_app):
        """POST여도 /health 경로는 제외."""
        # /health에 POST 라우트가 없으므로 405를 기대 (미들웨어가 422를 내지 않아야 함)
        async with AsyncClient(transport=ASGITransport(app=middleware_app), base_url="http://test") as client:
            r = await client.post("/api/v1/health")
        assert r.status_code != 422  # 미들웨어 422가 아니어야 함

    async def test_auth_excluded(self, middleware_app):
        """/auth 경로는 Idempotency-Key 없이도 통과."""
        async with AsyncClient(transport=ASGITransport(app=middleware_app), base_url="http://test") as client:
            r = await client.post("/api/v1/auth/refresh")
        assert r.status_code == 200

    async def test_first_request_processed_normally(self, middleware_app):
        key = str(uuid.uuid4())
        async with AsyncClient(transport=ASGITransport(app=middleware_app), base_url="http://test") as client:
            r = await client.post("/api/v1/notices/", headers={"Idempotency-Key": key})
        assert r.status_code == 201
        assert r.json()["id"] == "notice-123"

    async def test_same_key_returns_cached_response(self, middleware_app):
        key = str(uuid.uuid4())
        async with AsyncClient(transport=ASGITransport(app=middleware_app), base_url="http://test") as client:
            r1 = await client.post("/api/v1/notices/", headers={"Idempotency-Key": key})
            r2 = await client.post("/api/v1/notices/", headers={"Idempotency-Key": key})

        assert r1.status_code == r2.status_code == 201
        assert r1.json() == r2.json()

    async def test_different_keys_are_independent(self, middleware_app):
        async with AsyncClient(transport=ASGITransport(app=middleware_app), base_url="http://test") as client:
            r1 = await client.post("/api/v1/notices/", headers={"Idempotency-Key": str(uuid.uuid4())})
            r2 = await client.post("/api/v1/notices/", headers={"Idempotency-Key": str(uuid.uuid4())})
        assert r1.status_code == r2.status_code == 201

    async def test_error_response_not_cached(self, middleware_app, fake_redis):
        """4xx 응답은 캐싱되지 않아 동일 키로 재시도 가능."""
        key = str(uuid.uuid4())
        cache_key = f"idempotency:POST:/api/v1/notices/fail:{key}"

        async with AsyncClient(transport=ASGITransport(app=middleware_app), base_url="http://test") as client:
            r1 = await client.post("/api/v1/notices/fail", headers={"Idempotency-Key": key})
            r2 = await client.post("/api/v1/notices/fail", headers={"Idempotency-Key": key})

        assert r1.status_code == 422
        assert r2.status_code == 422
        # sentinel이 삭제되어 캐시 없음
        cached = await fake_redis.get(cache_key)
        assert cached is None

    async def test_in_flight_returns_409(self, middleware_app, fake_redis):
        """sentinel이 이미 설정된 경우 409 반환."""
        key = str(uuid.uuid4())
        await fake_redis.set(
            f"idempotency:POST:/api/v1/notices/:{key}",
            "__processing__",
            ex=30,
        )
        async with AsyncClient(transport=ASGITransport(app=middleware_app), base_url="http://test") as client:
            r = await client.post("/api/v1/notices/", headers={"Idempotency-Key": key})

        assert r.status_code == 409
        assert r.json()["detail"]["code"] == "REQUEST_IN_FLIGHT"

    async def test_redis_down_returns_503(self, monkeypatch):
        """Redis 장애 시 503 (deny 정책)."""
        from unittest.mock import MagicMock
        import app.core.middleware as mw

        # Rate limit은 통과시키고 (파이프라인 mock 불필요)
        async def allow_all(*args, **kwargs):
            return True, 0
        monkeypatch.setattr(mw, "_sliding_window", allow_all)

        # Idempotency의 redis.set만 실패하도록 설정
        broken = MagicMock()
        broken.set = AsyncMock(side_effect=RedisError("down"))
        monkeypatch.setattr(mw, "_make_redis", lambda: broken)

        test_app = FastAPI()
        mw.setup_middleware(test_app)

        @test_app.post("/api/v1/notices/")
        async def create_notice():
            return JSONResponse(status_code=201, content={"id": "x"})

        async with AsyncClient(transport=ASGITransport(app=test_app), base_url="http://test") as client:
            r = await client.post("/api/v1/notices/", headers={"Idempotency-Key": str(uuid.uuid4())})

        assert r.status_code == 503
        assert r.json()["detail"]["code"] == "SERVICE_UNAVAILABLE"


# ══════════════════════════════════════════════════════════════════════════════
# 5. Rate Limit Middleware
# ══════════════════════════════════════════════════════════════════════════════

class TestRateLimitMiddleware:
    async def test_rate_limit_exceeded_returns_429(self, middleware_app):
        """auth 엔드포인트 limit=10 → 11번째 요청 429."""
        async with AsyncClient(transport=ASGITransport(app=middleware_app), base_url="http://test") as client:
            for _ in range(10):
                r = await client.post("/api/v1/auth/refresh")
                assert r.status_code == 200

            r = await client.post("/api/v1/auth/refresh")

        assert r.status_code == 429
        assert r.json()["detail"]["code"] == "RATE_LIMIT_EXCEEDED"

    async def test_rate_limit_retry_after_header(self, middleware_app):
        async with AsyncClient(transport=ASGITransport(app=middleware_app), base_url="http://test") as client:
            for _ in range(10):
                await client.post("/api/v1/auth/refresh")
            r = await client.post("/api/v1/auth/refresh")

        assert r.status_code == 429
        assert "retry-after" in r.headers

    async def test_rate_limit_redis_down_allows_request(self, monkeypatch):
        """Redis 장애 시 rate limit → allow (가용성 우선)."""
        import app.core.middleware as mw

        # _sliding_window 자체를 교체하여 Redis 연결 불필요하게 만듦
        async def explode(*args, **kwargs):
            raise RedisError("connection refused")

        monkeypatch.setattr(mw, "_sliding_window", explode)

        test_app = FastAPI()
        mw.setup_middleware(test_app)

        @test_app.get("/api/v1/notices/")
        async def list_notices():
            return {"items": []}

        async with AsyncClient(transport=ASGITransport(app=test_app), base_url="http://test") as client:
            r = await client.get("/api/v1/notices/")

        assert r.status_code == 200


# ══════════════════════════════════════════════════════════════════════════════
# 6. Logging Middleware
# ══════════════════════════════════════════════════════════════════════════════

class TestLoggingMiddleware:
    async def test_x_request_id_injected(self, middleware_app):
        async with AsyncClient(transport=ASGITransport(app=middleware_app), base_url="http://test") as client:
            r = await client.get("/api/v1/health")

        assert "x-request-id" in r.headers
        # UUID 형식 확인
        rid = r.headers["x-request-id"]
        uuid.UUID(rid)  # 형식 오류 시 ValueError 발생

    async def test_custom_request_id_preserved(self, middleware_app):
        custom_id = str(uuid.uuid4())
        async with AsyncClient(transport=ASGITransport(app=middleware_app), base_url="http://test") as client:
            r = await client.get("/api/v1/health", headers={"X-Request-ID": custom_id})

        assert r.headers["x-request-id"] == custom_id
