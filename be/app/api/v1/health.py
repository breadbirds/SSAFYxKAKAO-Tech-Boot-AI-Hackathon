from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from redis.asyncio import Redis
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.redis import get_redis
from app.db.session import get_db

router = APIRouter(tags=["health"])


@router.get(
    "/health",
    summary="서버 상태 확인",
    description="""
DB(PostgreSQL)와 Redis 연결 상태를 확인합니다.

모두 정상이면 `200 OK`, 하나라도 응답하지 않으면 `503 Service Unavailable`을 반환합니다.

```json
{
  "status": "ok",
  "db": "ok",
  "redis": "ok"
}
```

배포 후 컨테이너 헬스 체크나 모니터링 용도로 사용하세요.
프론트에서 직접 폴링할 필요는 없습니다.
""",
    responses={
        200: {"description": "모든 인프라 정상"},
        503: {"description": "DB 또는 Redis 연결 오류"},
    },
)
async def health_check(
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis),
) -> JSONResponse:
    db_status = "ok"
    redis_status = "ok"

    try:
        await db.execute(text("SELECT 1"))
    except Exception:
        db_status = "error"

    try:
        await redis.ping()
    except Exception:
        redis_status = "error"

    overall = "ok" if db_status == "ok" and redis_status == "ok" else "degraded"
    return JSONResponse(
        status_code=200 if overall == "ok" else 503,
        content={"status": overall, "db": db_status, "redis": redis_status},
    )
