"""
파일 업로드 서비스.
- AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY / S3_BUCKET_NAME 이 모두 설정된 경우 → S3
- 그 외 → 로컬 디렉토리(UPLOAD_DIR) 저장 후 정적 URL 반환
"""
import uuid
from pathlib import Path

from fastapi import HTTPException

from app.core.config import settings


def _s3_configured() -> bool:
    return bool(
        settings.AWS_ACCESS_KEY_ID
        and settings.AWS_SECRET_ACCESS_KEY
        and settings.S3_BUCKET_NAME
    )


# ── S3 ────────────────────────────────────────────────────────────────────────

def _s3_client():
    import boto3
    return boto3.client(
        "s3",
        region_name=settings.AWS_REGION,
        aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
    )


def _s3_public_url(key: str) -> str:
    return (
        f"https://{settings.S3_BUCKET_NAME}"
        f".s3.{settings.AWS_REGION}.amazonaws.com/{key}"
    )


async def _upload_s3(
    file_bytes: bytes, original_filename: str, content_type: str, folder: str
) -> str:
    from botocore.exceptions import BotoCoreError, ClientError

    ext = Path(original_filename).suffix
    key = f"{folder}/{uuid.uuid4()}{ext}"
    try:
        _s3_client().put_object(
            Bucket=settings.S3_BUCKET_NAME,
            Key=key,
            Body=file_bytes,
            ContentType=content_type,
        )
    except (BotoCoreError, ClientError) as exc:
        raise HTTPException(
            502,
            detail={"code": "S3_ERROR", "message": "파일 업로드에 실패했습니다."},
        ) from exc
    return _s3_public_url(key)


async def _delete_s3(url: str) -> None:
    from botocore.exceptions import BotoCoreError, ClientError

    prefix = (
        f"https://{settings.S3_BUCKET_NAME}"
        f".s3.{settings.AWS_REGION}.amazonaws.com/"
    )
    if not url.startswith(prefix):
        return
    key = url[len(prefix):]
    try:
        _s3_client().delete_object(Bucket=settings.S3_BUCKET_NAME, Key=key)
    except (BotoCoreError, ClientError):
        pass


# ── 로컬 폴백 ────────────────────────────────────────────────────────────────

def _local_url(key: str) -> str:
    return f"{settings.API_BASE_URL.rstrip('/')}/uploads/{key}"


async def _upload_local(
    file_bytes: bytes, original_filename: str, folder: str
) -> str:
    ext = Path(original_filename).suffix
    key = f"{folder}/{uuid.uuid4()}{ext}"
    dest = Path(settings.UPLOAD_DIR) / key
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(file_bytes)
    return _local_url(key)


async def _delete_local(url: str) -> None:
    prefix = f"{settings.API_BASE_URL.rstrip('/')}/uploads/"
    if not url.startswith(prefix):
        return
    key = url[len(prefix):]
    path = Path(settings.UPLOAD_DIR) / key
    try:
        path.unlink(missing_ok=True)
    except OSError:
        pass


# ── 파일 검증 ────────────────────────────────────────────────────────────────

MAX_FILE_SIZE = 1 * 1024 * 1024 * 1024  # 1GB

ALLOWED_EXTENSIONS = {
    ".pdf", ".ppt", ".pptx", ".doc", ".docx", ".xls", ".xlsx",
    ".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg",
    ".mp4", ".mov", ".avi", ".mkv",
    ".zip", ".tar", ".gz",
    ".txt", ".md",
}


def validate_file(file_bytes: bytes, original_filename: str) -> None:
    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            413,
            detail={"code": "FILE_TOO_LARGE", "message": "파일 크기는 1GB를 초과할 수 없습니다."},
        )
    ext = Path(original_filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            415,
            detail={"code": "UNSUPPORTED_FILE_TYPE", "message": f"허용되지 않는 파일 형식입니다. ({ext})"},
        )


# ── 공개 인터페이스 ───────────────────────────────────────────────────────────

async def upload_file(
    file_bytes: bytes,
    original_filename: str,
    content_type: str,
    folder: str = "submissions",
) -> str:
    """S3 또는 로컬에 파일 업로드 후 공개 URL 반환."""
    if _s3_configured():
        return await _upload_s3(file_bytes, original_filename, content_type, folder)
    return await _upload_local(file_bytes, original_filename, folder)


async def delete_file(url: str) -> None:
    """URL로부터 파일 삭제 (S3 또는 로컬)."""
    if _s3_configured():
        await _delete_s3(url)
    else:
        await _delete_local(url)
