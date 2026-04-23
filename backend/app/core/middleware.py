"""
미들웨어 3종 세트 (적용 순서: Logging → RateLimit → Idempotency → routes)

main.py 에서 역순으로 add_middleware():
    app.add_middleware(IdempotencyMiddleware)   # 가장 나중에 추가 = 가장 안쪽
    app.add_middleware(RateLimitMiddleware)
    app.add_middleware(LoggingMiddleware)       # 가장 먼저 추가 = 가장 바깥쪽
"""
import json
import time
import uuid
import uuid
from typing import Callable

from fastapi import FastAPI
from fastapi.responses import JSONResponse
from redis.asyncio import Redis
from redis.exceptions import RedisError
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

from app.core.security import verify_token
from app.db.redis import get_redis_pool
from loguru import logger


# ── 공통 유틸 ──────────────────────────────────────────────────────────────────

def _get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    if request.client:
        return request.client.host
    return "unknown"


def _make_redis() -> Redis:
    """미들웨어용 Redis 클라이언트 (커넥션 풀 공유)."""
    return Redis(connection_pool=get_redis_pool())


def _error_response(status_code: int, code: str, message: str) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content={"detail": {"code": code, "message": message}},
    )


# ══════════════════════════════════════════════════════════════════════════════
# 1. 요청/응답 로깅
# ══════════════════════════════════════════════════════════════════════════════

class LoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        request_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())
        request.state.request_id = request_id

        logger.info(
            json.dumps(
                {
                    "event": "request",
                    "request_id": request_id,
                    "method": request.method,
                    "path": request.url.path,
                    "client_ip": _get_client_ip(request),
                }
            )
        )

        start = time.perf_counter()
        response = await call_next(request)
        latency_ms = round((time.perf_counter() - start) * 1000, 2)

        response.headers["X-Request-ID"] = request_id

        logger.info(
            json.dumps(
                {
                    "event": "response",
                    "request_id": request_id,
                    "status": response.status_code,
                    "latency_ms": latency_ms,
                }
            )
        )
        return response


# ══════════════════════════════════════════════════════════════════════════════
# 2. Rate Limiting (Sliding Window, Redis)
# ══════════════════════════════════════════════════════════════════════════════

# (path_prefix, method_or_ANY, limit, window_sec, key_type)
_RATE_LIMIT_RULES: list[tuple[str, str, int, int, str]] = [
    ("/api/v1/auth",        "ANY",  10,  60, "ip"),
    ("/api/v1/submissions", "POST",  5,  60, "user_id"),
    ("/api/v1",             "ANY",  200, 60, "ip"),
]


async def _sliding_window(
    redis: Redis, key: str, limit: int, window: int
) -> tuple[bool, int]:
    """(allowed, current_count) 반환."""
    now = time.time()
    # 멤버 키를 uuid로 유니크하게 유지: 동일 timestamp 요청이 zadd 중복 제거되는 것 방지
    member = f"{now}:{uuid.uuid4()}"
    pipe = redis.pipeline()
    pipe.zremrangebyscore(key, 0, now - window)
    pipe.zadd(key, {member: now})
    pipe.zcard(key)
    pipe.expire(key, window)
    results = await pipe.execute()
    count: int = results[2]
    return count <= limit, count


def _get_rate_limit_identifier(request: Request, key_type: str) -> str:
    if key_type == "user_id":
        token = request.cookies.get("access_token")
        if token:
            payload = verify_token(token, token_type="access")
            if payload:
                return f"user:{payload['sub']}"
    return f"ip:{_get_client_ip(request)}"


class RateLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        path = request.url.path
        method = request.method

        matched: tuple[str, str, int, int, str] | None = None
        for rule in _RATE_LIMIT_RULES:
            prefix, rule_method, *_ = rule
            if not path.startswith(prefix):
                continue
            if rule_method != "ANY" and method != rule_method:
                continue
            matched = rule  # type: ignore[assignment]
            break

        if matched is None:
            return await call_next(request)

        path_prefix, rule_method, limit, window, key_type = matched
        identifier = _get_rate_limit_identifier(request, key_type)
        redis_key = f"rate_limit:{path_prefix}:{rule_method}:{identifier}"

        try:
            redis = _make_redis()
            allowed, _ = await _sliding_window(redis, redis_key, limit, window)
        except RedisError:
            # fallback: allow (가용성 우선)
            logger.warning(
                json.dumps(
                    {
                        "event": "redis_fallback",
                        "policy": "rate_limit",
                        "action": "allow",
                        "path": path,
                    }
                )
            )
            return await call_next(request)

        if not allowed:
            return JSONResponse(
                status_code=429,
                content={"detail": {"code": "RATE_LIMIT_EXCEEDED", "message": "요청 횟수를 초과했습니다. 잠시 후 다시 시도해주세요."}},
                headers={"Retry-After": str(window)},
            )

        return await call_next(request)


# ══════════════════════════════════════════════════════════════════════════════
# 3. Idempotency (POST·PUT, /health·/auth 제외)
# ══════════════════════════════════════════════════════════════════════════════

_IDEMPOTENCY_EXCLUDE_PREFIXES = ("/api/v1/health", "/api/v1/auth")
_IDEMPOTENCY_SENTINEL = "__processing__"
_IDEMPOTENCY_TTL = 86400        # 캐시 유지 24h
_SENTINEL_TTL = 30              # in-flight sentinel TTL 30s


def _needs_idempotency(request: Request) -> bool:
    if request.method not in ("POST", "PUT"):
        return False
    path = request.url.path
    return not any(path.startswith(p) for p in _IDEMPOTENCY_EXCLUDE_PREFIXES)


async def _read_body(response: Response) -> tuple[bytes, Response]:
    """StreamingResponse 포함 모든 응답의 body를 수집 후 일반 Response로 재구성."""
    chunks: list[bytes] = []
    async for chunk in response.body_iterator:  # type: ignore[attr-defined]
        chunks.append(chunk if isinstance(chunk, bytes) else chunk.encode())
    body = b"".join(chunks)

    # transfer-encoding / content-length 는 재구성 Response 에서 자동 재계산
    headers = {
        k: v
        for k, v in response.headers.items()
        if k.lower() not in ("transfer-encoding", "content-length")
    }
    return body, Response(
        content=body,
        status_code=response.status_code,
        headers=headers,
        media_type=response.media_type,
    )


class IdempotencyMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        if not _needs_idempotency(request):
            return await call_next(request)

        idem_key = request.headers.get("Idempotency-Key")
        if not idem_key:
            return _error_response(
                422,
                "VALIDATION_ERROR",
                "Idempotency-Key 헤더가 필요합니다.",
            )

        cache_key = (
            f"idempotency:{request.method}:{request.url.path}:{idem_key}"
        )
        redis = _make_redis()

        # ── 1단계: SETNX로 sentinel 원자적 선점 ──────────────────────────────
        try:
            acquired = await redis.set(
                cache_key, _IDEMPOTENCY_SENTINEL, nx=True, ex=_SENTINEL_TTL
            )
        except RedisError:
            # Redis 장애 → deny (중복 처리 방지 우선)
            return _error_response(
                503,
                "SERVICE_UNAVAILABLE",
                "일시적으로 사용할 수 없습니다.",
            )

        if not acquired:
            # 키가 이미 존재 → 캐시 응답 or in-flight
            try:
                cached_raw = await redis.get(cache_key)
            except RedisError:
                return _error_response(
                    503,
                    "SERVICE_UNAVAILABLE",
                    "일시적으로 사용할 수 없습니다.",
                )

            if cached_raw is None:
                # sentinel이 만료와 동시에 경쟁한 극단적 케이스 → 새 요청으로 처리
                # (재귀 없이 단순히 통과시킴; 실운영에선 발생 빈도 극히 낮음)
                return await call_next(request)

            if cached_raw == _IDEMPOTENCY_SENTINEL:
                # 동일 키 요청이 현재 처리 중
                return _error_response(
                    409,
                    "REQUEST_IN_FLIGHT",
                    "동일한 Idempotency-Key로 요청이 처리 중입니다.",
                )

            # 캐시된 응답 반환
            try:
                cached = json.loads(cached_raw)
                return JSONResponse(
                    status_code=cached["status_code"],
                    content=cached["body"],
                )
            except (json.JSONDecodeError, KeyError):
                # 손상된 캐시 → 새 요청으로 처리 (sentinel 삭제 후)
                try:
                    await redis.delete(cache_key)
                except RedisError:
                    pass
                return await call_next(request)

        # ── 2단계: sentinel 선점 성공 → 실제 요청 처리 ───────────────────────
        response = await call_next(request)
        body, rebuilt_response = await _read_body(response)

        # 2xx 응답만 캐싱 (에러는 캐싱하지 않아 클라이언트 재시도 가능)
        if 200 <= response.status_code < 300:
            try:
                body_json = json.loads(body)
                await redis.setex(
                    cache_key,
                    _IDEMPOTENCY_TTL,
                    json.dumps(
                        {"status_code": response.status_code, "body": body_json}
                    ),
                )
            except (RedisError, json.JSONDecodeError, UnicodeDecodeError):
                # 캐싱 실패 → sentinel 제거하여 다음 요청이 정상 처리되도록
                try:
                    await redis.delete(cache_key)
                except RedisError:
                    pass
        else:
            # 실패 응답 → sentinel 제거 (클라이언트가 수정 후 동일 키로 재시도 가능)
            try:
                await redis.delete(cache_key)
            except RedisError:
                pass

        return rebuilt_response


# ══════════════════════════════════════════════════════════════════════════════
# 등록 헬퍼
# ══════════════════════════════════════════════════════════════════════════════

def setup_middleware(app: FastAPI) -> None:
    """
    Starlette middleware 스택은 나중에 추가할수록 바깥쪽(먼저 실행).
    원하는 실행 순서: Logging → RateLimit → Idempotency → routes
    → 역순으로 add_middleware
    """
    app.add_middleware(IdempotencyMiddleware)
    app.add_middleware(RateLimitMiddleware)
    app.add_middleware(LoggingMiddleware)
