"""
Step 6 검증: GET /api/v1/health
"""
import pytest
from httpx import ASGITransport, AsyncClient
from unittest.mock import AsyncMock, MagicMock
from sqlalchemy.exc import OperationalError

from app.db.redis import get_redis
from app.db.session import get_db
from app.main import app


# ── 의존성 오버라이드 헬퍼 ──────────────────────────────────────────────────────

def _make_ok_db():
    db = AsyncMock()
    db.execute = AsyncMock(return_value=None)
    return db


def _make_broken_db():
    db = AsyncMock()
    db.execute = AsyncMock(side_effect=OperationalError("conn", {}, Exception("down")))
    return db


def _make_ok_redis():
    r = AsyncMock()
    r.ping = AsyncMock(return_value=True)
    return r


def _make_broken_redis():
    r = AsyncMock()
    r.ping = AsyncMock(side_effect=Exception("connection refused"))
    return r


# ── 테스트 ───────────────────────────────────────────────────────────────────

class TestHealth:
    async def test_health_ok(self):
        app.dependency_overrides[get_db] = lambda: _make_ok_db()
        app.dependency_overrides[get_redis] = lambda: _make_ok_redis()

        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
                r = await client.get("/api/v1/health")

            assert r.status_code == 200
            body = r.json()
            assert body["status"] == "ok"
            assert body["db"] == "ok"
            assert body["redis"] == "ok"
        finally:
            app.dependency_overrides.clear()

    async def test_health_db_down(self):
        app.dependency_overrides[get_db] = lambda: _make_broken_db()
        app.dependency_overrides[get_redis] = lambda: _make_ok_redis()

        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
                r = await client.get("/api/v1/health")

            assert r.status_code == 503
            body = r.json()
            assert body["status"] == "degraded"
            assert body["db"] == "error"
            assert body["redis"] == "ok"
        finally:
            app.dependency_overrides.clear()

    async def test_health_redis_down(self):
        app.dependency_overrides[get_db] = lambda: _make_ok_db()
        app.dependency_overrides[get_redis] = lambda: _make_broken_redis()

        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
                r = await client.get("/api/v1/health")

            assert r.status_code == 503
            body = r.json()
            assert body["status"] == "degraded"
            assert body["db"] == "ok"
            assert body["redis"] == "error"
        finally:
            app.dependency_overrides.clear()

    async def test_health_both_down(self):
        app.dependency_overrides[get_db] = lambda: _make_broken_db()
        app.dependency_overrides[get_redis] = lambda: _make_broken_redis()

        try:
            async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
                r = await client.get("/api/v1/health")

            assert r.status_code == 503
            body = r.json()
            assert body["status"] == "degraded"
            assert body["db"] == "error"
            assert body["redis"] == "error"
        finally:
            app.dependency_overrides.clear()
