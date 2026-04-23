import uuid

from fastapi import APIRouter, Depends, Query, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import PagedResponse
from app.schemas.submission import (
    FileAttachment,
    SubmissionCreate,
    SubmissionDetail,
    SubmissionListItem,
    SubmissionUpdate,
)
from app.services import submission_service, s3_service

router = APIRouter(tags=["submissions"])


@router.get("/", response_model=PagedResponse[SubmissionListItem])
async def list_submissions(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
) -> PagedResponse[SubmissionListItem]:
    return await submission_service.list_submissions(db, page=page, size=size)


@router.get("/{submission_id}", response_model=SubmissionDetail)
async def get_submission(
    submission_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
) -> SubmissionDetail:
    return await submission_service.get_submission(db, submission_id)


@router.post("/", response_model=SubmissionDetail, status_code=201)
async def create_submission(
    data: SubmissionCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SubmissionDetail:
    return await submission_service.create_submission(db, data, current_user)


@router.put("/{submission_id}", response_model=SubmissionDetail)
async def update_submission(
    submission_id: uuid.UUID,
    data: SubmissionUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SubmissionDetail:
    return await submission_service.update_submission(db, submission_id, data, current_user)


@router.delete("/{submission_id}", status_code=204)
async def delete_submission(
    submission_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    await submission_service.delete_submission(db, submission_id, current_user)


@router.post("/{submission_id}/files", response_model=SubmissionDetail, status_code=201)
async def upload_file(
    submission_id: uuid.UUID,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SubmissionDetail:
    file_bytes = await file.read()
    url = await s3_service.upload_file(
        file_bytes=file_bytes,
        original_filename=file.filename or "upload",
        content_type=file.content_type or "application/octet-stream",
    )
    file_meta = FileAttachment(
        name=file.filename or "upload",
        url=url,
        size=len(file_bytes),
        content_type=file.content_type or "application/octet-stream",
    )
    return await submission_service.add_file(db, submission_id, file_meta, current_user)
