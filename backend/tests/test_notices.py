"""
Step 8 검증: GET·POST·PUT·DELETE /api/v1/notices/
권한 매트릭스: OPERATOR / PARTICIPANT / ANONYMOUS
"""
import uuid
from datetime import datetime, timezone
from unittest.mock import AsyncMock, MagicMock

import pytest
from httpx import ASGITransport, AsyncClient

import app.core.middleware as mw
from app.core.security import create_access_token
from app.db.redis import get_redis
from app.db.session import get_db
from app.main import app

_OPERATOR_ID    = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb"
_PARTICIPANT_ID = "cccccccc-cccc-cccc-cccc-cccccccccccc"
_NOTICE_ID      = "dddddddd-dddd-dddd-dddd-dddddddddddd"

_TS = datetime(2026, 6, 1, 9, 0, 0, tzinfo=timezone.utc)


# ── 픽스처 헬퍼 ──────────────────────────────────────────────────────────────

def _make_user(user_id: str, role: str) -> MagicMock:
    u = MagicMock()
    u.id = uuid.UUID(user_id)
    u.email = f"{role.lower()}@test.com"
    u.name = role
    u.profile_image = None
    u.role = role
    u.is_active = True
    return u


def _make_notice(notice_id: str = _NOTICE_ID) -> MagicMock:
    author = _make_user(_OPERATOR_ID, "OPERATOR")
    n = MagicMock()
    n.id = uuid.UUID(notice_id)
    n.title = "테스트 공지"
    n.content = "<p>내용</p>"
    n.is_pinned = False
    n.created_by = uuid.UUID(_OPERATOR_ID)
    n.creator = author
    n.created_at = _TS
    n.updated_at = _TS
    n.deleted_at = None
    return n


# ── DB Mock 팩토리 ────────────────────────────────────────────────────────────

def _db_with_notice(notice: MagicMock | None = None):
    """list_notices: 익명 허용, count + scalars 두 번 execute."""
    db = AsyncMock()
    count_result = MagicMock()
    count_result.scalar_one.return_value = 1 if notice else 0
    scalars_result = MagicMock()
    scalars_result.scalars.return_value.all.return_value = [notice] if notice else []
    db.execute = AsyncMock(side_effect=[count_result, scalars_result])
    db.flush = AsyncMock()
    db.add = MagicMock()
    db.refresh = AsyncMock()
    return db


def _db_single(notice: MagicMock | None = None):
    """get_notice: 익명 허용, 단일 execute."""
    db = AsyncMock()
    result = MagicMock()
    result.scalar_one_or_none.return_value = notice
    db.execute = AsyncMock(return_value=result)
    db.flush = AsyncMock()
    db.add = MagicMock()
    db.refresh = AsyncMock()
    return db


def _db_for_user(user: MagicMock | None):
    """인증 필요 엔드포인트용: get_current_user는 db.get() 사용."""
    db = AsyncMock()
    db.get = AsyncMock(return_value=user)
    db.flush = AsyncMock()
    db.add = MagicMock()
    db.refresh = AsyncMock()
    return db


def _db_for_create(user: MagicMock):
    """POST create: db.get(user) + db.refresh로 timestamps/creator 주입."""
    db = AsyncMock()
    db.get = AsyncMock(return_value=user)
    db.add = MagicMock()
    db.flush = AsyncMock()

    async def _mock_refresh(obj, attrs=None):
        obj.id = uuid.uuid4()
        obj.creator = user
        obj.created_at = _TS
        obj.updated_at = _TS

    db.refresh = AsyncMock(side_effect=_mock_refresh)
    return db


def _db_for_update(user: MagicMock, notice: MagicMock | None):
    """PUT update: db.get(user) + db.execute(notice)."""
    db = AsyncMock()
    db.get = AsyncMock(return_value=user)
    db.flush = AsyncMock()
    result = MagicMock()
    result.scalar_one_or_none.return_value = notice
    db.execute = AsyncMock(return_value=result)
    return db


def _db_for_delete(user: MagicMock, notice: MagicMock | None):
    """DELETE: db.get(user) + db.execute(notice)."""
    db = AsyncMock()
    db.get = AsyncMock(return_value=user)
    db.flush = AsyncMock()
    result = MagicMock()
    result.scalar_one_or_none.return_value = notice
    db.execute = AsyncMock(return_value=result)
    return db


def _override_redis():
    async def _dep():
        r = AsyncMock()
        r.ping = AsyncMock(return_value=True)
        pipe = MagicMock()
        pipe.execute = AsyncMock(return_value=[0, 1, 1, True])
        r.pipeline.return_value = pipe
        return r
    return _dep


# ── 미들웨어 Redis 패치 컨텍스트 ──────────────────────────────────────────────

class _PatchMwRedis:
    """POST·PUT Idempotency 미들웨어가 real Redis 대신 fake_redis를 사용하도록."""
    def __init__(self, fake_redis):
        self._fake = fake_redis
        self._orig = None

    def __enter__(self):
        self._orig = mw._make_redis
        mw._make_redis = lambda: self._fake
        return self

    def __exit__(self, *_):
        mw._make_redis = self._orig


# ══════════════════════════════════════════════════════════════════════════════
# 1. GET (모든 역할 허용)
# ══════════════════════════════════════════════════════════════════════════════

class TestNoticeRead:
    async def test_list_anonymous_200(self, fake_redis):
        notice = _make_notice()
        app.dependency_overrides[get_db]    = lambda: _db_with_notice(notice)
        app.dependency_overrides[get_redis] = _override_redis()
        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                r = await c.get("/api/v1/notices/")
            assert r.status_code == 200
            body = r.json()
            assert "items" in body
            assert body["total"] == 1
        finally:
            app.dependency_overrides.clear()

    async def test_detail_anonymous_200(self, fake_redis):
        notice = _make_notice()
        app.dependency_overrides[get_db]    = lambda: _db_single(notice)
        app.dependency_overrides[get_redis] = _override_redis()
        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                r = await c.get(f"/api/v1/notices/{_NOTICE_ID}")
            assert r.status_code == 200
            assert r.json()["id"] == _NOTICE_ID
        finally:
            app.dependency_overrides.clear()

    async def test_detail_not_found_404(self, fake_redis):
        app.dependency_overrides[get_db]    = lambda: _db_single(None)
        app.dependency_overrides[get_redis] = _override_redis()
        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                r = await c.get(f"/api/v1/notices/{uuid.uuid4()}")
            assert r.status_code == 404
            assert r.json()["detail"]["code"] == "NOT_FOUND"
        finally:
            app.dependency_overrides.clear()


# ══════════════════════════════════════════════════════════════════════════════
# 2. POST (OPERATOR만 허용)
# ══════════════════════════════════════════════════════════════════════════════

class TestNoticeCreate:
    _payload = {
        "title": "새 공지",
        "content": "<p>내용입니다.</p>",
        "is_pinned": False,
    }

    async def test_operator_201(self, fake_redis):
        operator = _make_user(_OPERATOR_ID, "OPERATOR")
        app.dependency_overrides[get_db]    = lambda: _db_for_create(operator)
        app.dependency_overrides[get_redis] = _override_redis()
        with _PatchMwRedis(fake_redis):
            try:
                async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                    c.cookies.set("access_token", create_access_token(_OPERATOR_ID))
                    r = await c.post(
                        "/api/v1/notices/",
                        json=self._payload,
                        headers={"Idempotency-Key": str(uuid.uuid4())},
                    )
                assert r.status_code == 201
            finally:
                app.dependency_overrides.clear()

    async def test_participant_403(self, fake_redis):
        participant = _make_user(_PARTICIPANT_ID, "PARTICIPANT")
        app.dependency_overrides[get_db]    = lambda: _db_for_user(participant)
        app.dependency_overrides[get_redis] = _override_redis()
        with _PatchMwRedis(fake_redis):
            try:
                async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                    c.cookies.set("access_token", create_access_token(_PARTICIPANT_ID))
                    r = await c.post(
                        "/api/v1/notices/",
                        json=self._payload,
                        headers={"Idempotency-Key": str(uuid.uuid4())},
                    )
                assert r.status_code == 403
                assert r.json()["detail"]["code"] == "FORBIDDEN"
            finally:
                app.dependency_overrides.clear()

    async def test_anonymous_401(self, fake_redis):
        app.dependency_overrides[get_db]    = lambda: _db_for_user(None)
        app.dependency_overrides[get_redis] = _override_redis()
        with _PatchMwRedis(fake_redis):
            try:
                async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                    r = await c.post(
                        "/api/v1/notices/",
                        json=self._payload,
                        headers={"Idempotency-Key": str(uuid.uuid4())},
                    )
                assert r.status_code == 401
            finally:
                app.dependency_overrides.clear()

    async def test_missing_idempotency_key_422(self, fake_redis):
        operator = _make_user(_OPERATOR_ID, "OPERATOR")
        app.dependency_overrides[get_db]    = lambda: _db_for_user(operator)
        app.dependency_overrides[get_redis] = _override_redis()
        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                c.cookies.set("access_token", create_access_token(_OPERATOR_ID))
                r = await c.post("/api/v1/notices/", json=self._payload)
            assert r.status_code == 422
            assert r.json()["detail"]["code"] == "VALIDATION_ERROR"
        finally:
            app.dependency_overrides.clear()


# ══════════════════════════════════════════════════════════════════════════════
# 3. PUT (OPERATOR만 허용)
# ══════════════════════════════════════════════════════════════════════════════

class TestNoticeUpdate:
    async def test_operator_200(self, fake_redis):
        operator = _make_user(_OPERATOR_ID, "OPERATOR")
        notice   = _make_notice()
        app.dependency_overrides[get_db]    = lambda: _db_for_update(operator, notice)
        app.dependency_overrides[get_redis] = _override_redis()
        with _PatchMwRedis(fake_redis):
            try:
                async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                    c.cookies.set("access_token", create_access_token(_OPERATOR_ID))
                    r = await c.put(
                        f"/api/v1/notices/{_NOTICE_ID}",
                        json={"title": "수정된 제목"},
                        headers={"Idempotency-Key": str(uuid.uuid4())},
                    )
                assert r.status_code == 200
            finally:
                app.dependency_overrides.clear()

    async def test_participant_403(self, fake_redis):
        participant = _make_user(_PARTICIPANT_ID, "PARTICIPANT")
        app.dependency_overrides[get_db]    = lambda: _db_for_user(participant)
        app.dependency_overrides[get_redis] = _override_redis()
        with _PatchMwRedis(fake_redis):
            try:
                async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                    c.cookies.set("access_token", create_access_token(_PARTICIPANT_ID))
                    r = await c.put(
                        f"/api/v1/notices/{_NOTICE_ID}",
                        json={"title": "수정"},
                        headers={"Idempotency-Key": str(uuid.uuid4())},
                    )
                assert r.status_code == 403
            finally:
                app.dependency_overrides.clear()

    async def test_anonymous_401(self, fake_redis):
        app.dependency_overrides[get_db]    = lambda: _db_for_user(None)
        app.dependency_overrides[get_redis] = _override_redis()
        with _PatchMwRedis(fake_redis):
            try:
                async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                    r = await c.put(
                        f"/api/v1/notices/{_NOTICE_ID}",
                        json={"title": "수정"},
                        headers={"Idempotency-Key": str(uuid.uuid4())},
                    )
                assert r.status_code == 401
            finally:
                app.dependency_overrides.clear()


# ══════════════════════════════════════════════════════════════════════════════
# 4. DELETE (OPERATOR만, soft delete)
# ══════════════════════════════════════════════════════════════════════════════

class TestNoticeDelete:
    async def test_operator_soft_delete_204(self, fake_redis):
        operator = _make_user(_OPERATOR_ID, "OPERATOR")
        notice   = _make_notice()
        app.dependency_overrides[get_db]    = lambda: _db_for_delete(operator, notice)
        app.dependency_overrides[get_redis] = _override_redis()
        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                c.cookies.set("access_token", create_access_token(_OPERATOR_ID))
                r = await c.delete(f"/api/v1/notices/{_NOTICE_ID}")
            assert r.status_code == 204
            assert notice.deleted_at is not None
        finally:
            app.dependency_overrides.clear()

    async def test_participant_403(self, fake_redis):
        participant = _make_user(_PARTICIPANT_ID, "PARTICIPANT")
        app.dependency_overrides[get_db]    = lambda: _db_for_user(participant)
        app.dependency_overrides[get_redis] = _override_redis()
        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                c.cookies.set("access_token", create_access_token(_PARTICIPANT_ID))
                r = await c.delete(f"/api/v1/notices/{_NOTICE_ID}")
            assert r.status_code == 403
        finally:
            app.dependency_overrides.clear()

    async def test_anonymous_401(self, fake_redis):
        app.dependency_overrides[get_db]    = lambda: _db_for_user(None)
        app.dependency_overrides[get_redis] = _override_redis()
        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                r = await c.delete(f"/api/v1/notices/{_NOTICE_ID}")
            assert r.status_code == 401
        finally:
            app.dependency_overrides.clear()


# ══════════════════════════════════════════════════════════════════════════════
# 5. Idempotency 상세
# ══════════════════════════════════════════════════════════════════════════════

class TestNoticeIdempotency:
    async def test_same_key_returns_cached(self, fake_redis):
        """동일 Idempotency-Key로 두 번 POST → 두 번째는 캐시 응답."""
        operator = _make_user(_OPERATOR_ID, "OPERATOR")
        app.dependency_overrides[get_db]    = lambda: _db_for_create(operator)
        app.dependency_overrides[get_redis] = _override_redis()

        idem_key = str(uuid.uuid4())
        payload  = {"title": "공지", "content": "<p>내용</p>", "is_pinned": False}

        with _PatchMwRedis(fake_redis):
            try:
                async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                    c.cookies.set("access_token", create_access_token(_OPERATOR_ID))
                    r1 = await c.post("/api/v1/notices/", json=payload,
                                      headers={"Idempotency-Key": idem_key})
                    r2 = await c.post("/api/v1/notices/", json=payload,
                                      headers={"Idempotency-Key": idem_key})
                assert r1.status_code == 201
                assert r2.status_code == 201
                assert r1.json() == r2.json()
            finally:
                app.dependency_overrides.clear()
