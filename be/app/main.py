import sys
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from loguru import logger

from app.core.config import settings
from app.core.middleware import setup_middleware
from app.db.redis import close_redis_pool
from app.db.session import engine


def _configure_logging() -> None:
    logger.remove()
    logger.add(
        sys.stdout,
        format="{message}",
        level="INFO",
        serialize=False,   # 직렬화는 middleware에서 json.dumps()로 직접 처리
    )


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    _configure_logging()
    yield
    await close_redis_pool()
    await engine.dispose()


app = FastAPI(
    title="SSAFY x Kakao AI Hackathon API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS는 Logging보다 바깥에 위치해야 preflight OPTIONS 요청이 올바르게 처리됨
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*", "Idempotency-Key"],
    expose_headers=["X-Request-ID", "Retry-After"],
)

# Logging → RateLimit → Idempotency
setup_middleware(app)

from app.models import User, Notice, Submission  # noqa: F401 — populate SQLAlchemy mapper registry
from app.api.v1 import auth, health, notices, submissions

app.include_router(health.router,      prefix="/api/v1")
app.include_router(auth.router,        prefix="/api/v1/auth")
app.include_router(notices.router,     prefix="/api/v1/notices")
app.include_router(submissions.router, prefix="/api/v1/submissions")

# S3 미설정 시 로컬 업로드 디렉토리를 정적 파일로 서빙
_upload_dir = Path(settings.UPLOAD_DIR)
_upload_dir.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(_upload_dir)), name="uploads")
