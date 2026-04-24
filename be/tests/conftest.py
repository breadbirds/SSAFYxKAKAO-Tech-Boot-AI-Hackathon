import uuid
from unittest.mock import AsyncMock, MagicMock

import fakeredis
import pytest
import pytest_asyncio

import app.core.middleware as mw


@pytest.fixture(autouse=True)
def patch_mw_redis():
    """모든 테스트에서 rate-limit 미들웨어가 실제 Redis 대신 fakeredis를 사용하도록 패치."""
    fake = fakeredis.FakeAsyncRedis(decode_responses=True)
    original = mw._make_redis
    mw._make_redis = lambda: fake
    yield
    mw._make_redis = original


@pytest_asyncio.fixture
async def fake_redis():
    client = fakeredis.FakeAsyncRedis(decode_responses=True)
    yield client
    await client.aclose()


@pytest.fixture
def mock_user():
    user = MagicMock()
    user.id = uuid.UUID("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa")
    user.is_active = True
    user.role = "PARTICIPANT"
    return user


@pytest.fixture
def mock_db(mock_user):
    db = AsyncMock()
    db.get.return_value = mock_user
    return db
