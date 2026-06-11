import sys
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from pathlib import Path

import sentry_sdk
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from loguru import logger
from prometheus_fastapi_instrumentator import Instrumentator
from sentry_sdk.integrations.fastapi import FastApiIntegration
from sentry_sdk.integrations.sqlalchemy import SqlalchemyIntegration

from app.core.config import settings
from app.core.middleware import setup_middleware
from app.db.redis import close_redis_pool
from app.db.session import engine


def _init_sentry() -> None:
    if not settings.SENTRY_DSN:
        return
    sentry_sdk.init(
        dsn=settings.SENTRY_DSN,
        environment=settings.APP_ENV,
        integrations=[
            FastApiIntegration(),
            SqlalchemyIntegration(),
        ],
        traces_sample_rate=settings.SENTRY_TRACES_SAMPLE_RATE,
        profiles_sample_rate=settings.SENTRY_PROFILES_SAMPLE_RATE,
        send_default_pii=False,
    )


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
    _init_sentry()
    _configure_logging()
    yield
    await close_redis_pool()
    await engine.dispose()


_description = """
SSAFY x 카카오 AI 해커톤 2026 백엔드 API입니다.

## 인증 방식

토큰은 **httpOnly 쿠키**로 관리합니다. 자바스크립트에서 직접 읽거나 쓸 수 없고, 브라우저가 요청마다 자동으로 포함합니다.

인증이 필요한 모든 요청에 아래 옵션을 반드시 추가하세요.

```js
// fetch 사용 시
fetch('/api/v1/...', { credentials: 'include' })

// axios 사용 시 (전역 설정 권장)
axios.defaults.withCredentials = true
```

access_token 만료(401) 시 `/api/v1/auth/refresh`를 호출해 토큰을 갱신한 뒤 원래 요청을 재시도하면 됩니다.

## 에러 응답 형식

모든 에러는 아래 형식으로 반환합니다. `code` 필드로 에러 종류를 구분하세요.

```json
{
  "detail": {
    "code": "UNAUTHORIZED",
    "message": "로그인이 필요합니다."
  }
}
```

주요 에러 코드:

| code | 설명 |
|------|------|
| `UNAUTHORIZED` | 로그인 필요 또는 토큰 만료 |
| `FORBIDDEN` | 권한 없음 |
| `NOT_FOUND` | 리소스 없음 |
| `INVALID_STATE` | OAuth state 불일치 (CSRF 방지) |
| `TOKEN_REUSE_DETECTED` | refresh token 재사용 감지 (보안 차단) |

## Rate Limit

| 대상 | 한도 |
|------|------|
| `/api/v1/auth/*` | 분당 10회 (IP 기준) |
| `POST /api/v1/submissions` | 분당 5회 (유저 기준) |
| 그 외 전체 | 분당 200회 (IP 기준) |

한도 초과 시 `429 Too Many Requests`와 함께 `Retry-After` 헤더가 반환됩니다.

## 멱등성 (Idempotency)

`POST` 요청 시 `Idempotency-Key` 헤더를 포함해야 합니다. 네트워크 오류 등으로 동일 요청을 재시도할 때 중복 생성을 방지합니다.

```
Idempotency-Key: <UUID 형식 권장>
```
"""

_tags = [
    {
        "name": "auth",
        "description": "OAuth 로그인 및 토큰 관리. 구글과 카카오 로그인을 지원합니다.",
    },
    {
        "name": "notices",
        "description": "공지사항 CRUD. 조회는 누구나 가능하고, 작성·수정·삭제는 OPERATOR 권한이 필요합니다.",
    },
    {
        "name": "submissions",
        "description": "팀 제출물 CRUD. 조회는 누구나 가능하고, 작성·수정·삭제는 로그인이 필요합니다.",
    },
    {
        "name": "health",
        "description": "서버 및 인프라 상태 확인용입니다.",
    },
]

app = FastAPI(
    title="SSAFY x 카카오 AI 해커톤 2026 API",
    version="1.0.0",
    description=_description,
    openapi_tags=_tags,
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

Instrumentator().instrument(app).expose(app, endpoint="/api/v1/metrics", include_in_schema=False)

from app.models import User, Notice, Submission, Like, Question  # noqa: F401 — populate SQLAlchemy mapper registry
from app.api.v1 import auth, health, likes, notices, questions, submissions

app.include_router(health.router,      prefix="/api/v1")
app.include_router(auth.router,        prefix="/api/v1/auth")
app.include_router(notices.router,     prefix="/api/v1/notices")
app.include_router(submissions.router, prefix="/api/v1/submissions")
app.include_router(likes.router,       prefix="/api/v1/submissions")
app.include_router(questions.router,   prefix="/api/v1/questions")

# S3 미설정 시 로컬 업로드 디렉토리를 정적 파일로 서빙
_upload_dir = Path(settings.UPLOAD_DIR)
_upload_dir.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(_upload_dir)), name="uploads")
