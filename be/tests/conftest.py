import uuid
from unittest.mock import AsyncMock, MagicMock

import fakeredis
import pytest
import pytest_asyncio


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
