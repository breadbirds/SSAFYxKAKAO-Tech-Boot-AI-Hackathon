"""
Step 9 검증: GET·POST·PUT·DELETE /api/v1/submissions/
권한 매트릭스: 본인(PARTICIPANT·OPERATOR) / 타인 / ANONYMOUS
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

_OPERATOR_ID    = 1
_PARTICIPANT_ID = 2
_OTHER_ID       = 3
_SUBMISSION_ID  = 1

_TS = datetime(2026, 6, 1, 9, 0, 0, tzinfo=timezone.utc)


# ── 헬퍼 ──────────────────────────────────────────────────────────────────────

def _make_user(user_id: int, role: str) -> MagicMock:
    u = MagicMock()
    u.id = user_id
    u.email = f"{role.lower()}@test.com"
    u.name = role
    u.role = role
    u.is_active = True
    return u


def _make_submission(owner_id: int = _PARTICIPANT_ID) -> MagicMock:
    submitter = MagicMock()
    submitter.id = owner_id
    submitter.name = "테스트유저"

    s = MagicMock()
    s.id = _SUBMISSION_ID
    s.title = "테스트 제출물"
    s.description = "설명"
    s.team_name = "팀A"
    s.service_url = None
    s.thumbnail_url = None
    s.files = []
    s.submitted_by = owner_id
    s.submitter = submitter
    s.created_at = _TS
    s.updated_at = _TS
    s.deleted_at = None
    return s


def _db_list(submission: MagicMock | None = None):
    """list: count + scalars."""
    db = AsyncMock()
    count_result = MagicMock()
    count_result.scalar_one.return_value = 1 if submission else 0
    scalars_result = MagicMock()
    scalars_result.scalars.return_value.all.return_value = [submission] if submission else []
    db.execute = AsyncMock(side_effect=[count_result, scalars_result])
    db.flush = AsyncMock()
    return db


def _db_single(submission: MagicMock | None = None):
    """단일 조회 (익명 허용)."""
    db = AsyncMock()
    result = MagicMock()
    result.scalar_one_or_none.return_value = submission
    db.execute = AsyncMock(return_value=result)
    db.flush = AsyncMock()
    return db


def _db_for_user(user: MagicMock | None):
    """인증 전용 (db.get = user)."""
    db = AsyncMock()
    db.get = AsyncMock(return_value=user)
    db.flush = AsyncMock()
    db.add = MagicMock()
    db.refresh = AsyncMock()
    return db


def _db_for_create(user: MagicMock):
    """POST create: db.get + refresh populates fields."""
    db = AsyncMock()
    db.get = AsyncMock(return_value=user)
    db.add = MagicMock()
    db.flush = AsyncMock()

    async def _mock_refresh(obj, attrs=None):
        obj.id = 1
        obj.created_at = _TS
        obj.updated_at = _TS
        obj.files = []
        obj.thumbnail_url = None
        submitter = MagicMock()
        submitter.id = user.id
        submitter.name = user.name
        obj.submitter = submitter

    db.refresh = AsyncMock(side_effect=_mock_refresh)
    return db


def _db_for_modify(user: MagicMock, submission: MagicMock | None):
    """PUT·DELETE: db.get(user) + db.execute(submission)."""
    db = AsyncMock()
    db.get = AsyncMock(return_value=user)
    db.flush = AsyncMock()
    result = MagicMock()
    result.scalar_one_or_none.return_value = submission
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


class _PatchMwRedis:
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

class TestSubmissionRead:
    async def test_list_anonymous_200(self, fake_redis):
        submission = _make_submission()
        app.dependency_overrides[get_db]    = lambda: _db_list(submission)
        app.dependency_overrides[get_redis] = _override_redis()
        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                r = await c.get("/api/v1/submissions/")
            assert r.status_code == 200
            body = r.json()
            assert "items" in body
            assert body["total"] == 1
        finally:
            app.dependency_overrides.clear()

    async def test_detail_anonymous_200(self, fake_redis):
        submission = _make_submission()
        app.dependency_overrides[get_db]    = lambda: _db_single(submission)
        app.dependency_overrides[get_redis] = _override_redis()
        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                r = await c.get(f"/api/v1/submissions/{_SUBMISSION_ID}")
            assert r.status_code == 200
            assert r.json()["id"] == _SUBMISSION_ID
        finally:
            app.dependency_overrides.clear()

    async def test_detail_not_found_404(self, fake_redis):
        app.dependency_overrides[get_db]    = lambda: _db_single(None)
        app.dependency_overrides[get_redis] = _override_redis()
        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                r = await c.get("/api/v1/submissions/9999")
            assert r.status_code == 404
            assert r.json()["detail"]["code"] == "NOT_FOUND"
        finally:
            app.dependency_overrides.clear()


# ══════════════════════════════════════════════════════════════════════════════
# 2. POST (인증된 사용자만)
# ══════════════════════════════════════════════════════════════════════════════

class TestSubmissionCreate:
    _payload = {
        "title": "테스트 제출",
        "description": "설명",
        "team_name": "팀A",
        "service_url": None,
    }

    async def test_participant_201(self, fake_redis):
        participant = _make_user(_PARTICIPANT_ID, "PARTICIPANT")
        app.dependency_overrides[get_db]    = lambda: _db_for_create(participant)
        app.dependency_overrides[get_redis] = _override_redis()
        with _PatchMwRedis(fake_redis):
            try:
                async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                    c.cookies.set("access_token", create_access_token(str(_PARTICIPANT_ID)))
                    r = await c.post(
                        "/api/v1/submissions/",
                        json=self._payload,
                        headers={"Idempotency-Key": str(uuid.uuid4())},
                    )
                assert r.status_code == 201
            finally:
                app.dependency_overrides.clear()

    async def test_operator_201(self, fake_redis):
        operator = _make_user(_OPERATOR_ID, "OPERATOR")
        app.dependency_overrides[get_db]    = lambda: _db_for_create(operator)
        app.dependency_overrides[get_redis] = _override_redis()
        with _PatchMwRedis(fake_redis):
            try:
                async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                    c.cookies.set("access_token", create_access_token(str(_OPERATOR_ID)))
                    r = await c.post(
                        "/api/v1/submissions/",
                        json=self._payload,
                        headers={"Idempotency-Key": str(uuid.uuid4())},
                    )
                assert r.status_code == 201
            finally:
                app.dependency_overrides.clear()

    async def test_anonymous_401(self, fake_redis):
        app.dependency_overrides[get_db]    = lambda: _db_for_user(None)
        app.dependency_overrides[get_redis] = _override_redis()
        with _PatchMwRedis(fake_redis):
            try:
                async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                    r = await c.post(
                        "/api/v1/submissions/",
                        json=self._payload,
                        headers={"Idempotency-Key": str(uuid.uuid4())},
                    )
                assert r.status_code == 401
            finally:
                app.dependency_overrides.clear()

    async def test_missing_idempotency_key_422(self, fake_redis):
        participant = _make_user(_PARTICIPANT_ID, "PARTICIPANT")
        app.dependency_overrides[get_db]    = lambda: _db_for_user(participant)
        app.dependency_overrides[get_redis] = _override_redis()
        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                c.cookies.set("access_token", create_access_token(str(_PARTICIPANT_ID)))
                r = await c.post("/api/v1/submissions/", json=self._payload)
            assert r.status_code == 422
            assert r.json()["detail"]["code"] == "VALIDATION_ERROR"
        finally:
            app.dependency_overrides.clear()


# ══════════════════════════════════════════════════════════════════════════════
# 3. PUT (본인 또는 OPERATOR)
# ══════════════════════════════════════════════════════════════════════════════

class TestSubmissionUpdate:
    async def test_owner_200(self, fake_redis):
        owner = _make_user(_PARTICIPANT_ID, "PARTICIPANT")
        submission = _make_submission(owner_id=_PARTICIPANT_ID)
        app.dependency_overrides[get_db]    = lambda: _db_for_modify(owner, submission)
        app.dependency_overrides[get_redis] = _override_redis()
        with _PatchMwRedis(fake_redis):
            try:
                async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                    c.cookies.set("access_token", create_access_token(str(_PARTICIPANT_ID)))
                    r = await c.put(
                        f"/api/v1/submissions/{_SUBMISSION_ID}",
                        json={"title": "수정된 제목"},
                        headers={"Idempotency-Key": str(uuid.uuid4())},
                    )
                assert r.status_code == 200
            finally:
                app.dependency_overrides.clear()

    async def test_operator_can_update_others_200(self, fake_redis):
        operator = _make_user(_OPERATOR_ID, "OPERATOR")
        submission = _make_submission(owner_id=_PARTICIPANT_ID)
        app.dependency_overrides[get_db]    = lambda: _db_for_modify(operator, submission)
        app.dependency_overrides[get_redis] = _override_redis()
        with _PatchMwRedis(fake_redis):
            try:
                async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                    c.cookies.set("access_token", create_access_token(str(_OPERATOR_ID)))
                    r = await c.put(
                        f"/api/v1/submissions/{_SUBMISSION_ID}",
                        json={"title": "운영자 수정"},
                        headers={"Idempotency-Key": str(uuid.uuid4())},
                    )
                assert r.status_code == 200
            finally:
                app.dependency_overrides.clear()

    async def test_non_owner_403(self, fake_redis):
        other = _make_user(_OTHER_ID, "PARTICIPANT")
        submission = _make_submission(owner_id=_PARTICIPANT_ID)
        app.dependency_overrides[get_db]    = lambda: _db_for_modify(other, submission)
        app.dependency_overrides[get_redis] = _override_redis()
        with _PatchMwRedis(fake_redis):
            try:
                async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                    c.cookies.set("access_token", create_access_token(str(_OTHER_ID)))
                    r = await c.put(
                        f"/api/v1/submissions/{_SUBMISSION_ID}",
                        json={"title": "타인 수정 시도"},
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
                    r = await c.put(
                        f"/api/v1/submissions/{_SUBMISSION_ID}",
                        json={"title": "수정"},
                        headers={"Idempotency-Key": str(uuid.uuid4())},
                    )
                assert r.status_code == 401
            finally:
                app.dependency_overrides.clear()


# ══════════════════════════════════════════════════════════════════════════════
# 4. DELETE (본인 또는 OPERATOR, soft delete)
# ══════════════════════════════════════════════════════════════════════════════

class TestSubmissionDelete:
    async def test_owner_soft_delete_204(self, fake_redis):
        owner = _make_user(_PARTICIPANT_ID, "PARTICIPANT")
        submission = _make_submission(owner_id=_PARTICIPANT_ID)
        app.dependency_overrides[get_db]    = lambda: _db_for_modify(owner, submission)
        app.dependency_overrides[get_redis] = _override_redis()
        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                c.cookies.set("access_token", create_access_token(str(_PARTICIPANT_ID)))
                r = await c.delete(f"/api/v1/submissions/{_SUBMISSION_ID}")
            assert r.status_code == 204
            assert submission.deleted_at is not None
        finally:
            app.dependency_overrides.clear()

    async def test_operator_can_delete_others_204(self, fake_redis):
        operator = _make_user(_OPERATOR_ID, "OPERATOR")
        submission = _make_submission(owner_id=_PARTICIPANT_ID)
        app.dependency_overrides[get_db]    = lambda: _db_for_modify(operator, submission)
        app.dependency_overrides[get_redis] = _override_redis()
        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                c.cookies.set("access_token", create_access_token(str(_OPERATOR_ID)))
                r = await c.delete(f"/api/v1/submissions/{_SUBMISSION_ID}")
            assert r.status_code == 204
            assert submission.deleted_at is not None
        finally:
            app.dependency_overrides.clear()

    async def test_non_owner_403(self, fake_redis):
        other = _make_user(_OTHER_ID, "PARTICIPANT")
        submission = _make_submission(owner_id=_PARTICIPANT_ID)
        app.dependency_overrides[get_db]    = lambda: _db_for_modify(other, submission)
        app.dependency_overrides[get_redis] = _override_redis()
        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                c.cookies.set("access_token", create_access_token(str(_OTHER_ID)))
                r = await c.delete(f"/api/v1/submissions/{_SUBMISSION_ID}")
            assert r.status_code == 403
        finally:
            app.dependency_overrides.clear()

    async def test_anonymous_401(self, fake_redis):
        app.dependency_overrides[get_db]    = lambda: _db_for_user(None)
        app.dependency_overrides[get_redis] = _override_redis()
        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
                r = await c.delete(f"/api/v1/submissions/{_SUBMISSION_ID}")
            assert r.status_code == 401
        finally:
            app.dependency_overrides.clear()
