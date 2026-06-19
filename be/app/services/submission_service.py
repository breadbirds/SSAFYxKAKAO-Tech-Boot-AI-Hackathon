import math

from fastapi import HTTPException
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.submission import Submission
from app.models.user import User
from app.schemas.common import PagedResponse
from app.schemas.submission import (
    FileAttachment,
    SubmissionCreate,
    SubmissionDetail,
    SubmissionListItem,
    SubmissionUpdate,
)


def _assert_can_modify(submission: Submission, current_user: User) -> None:
    if current_user.role != "OPERATOR" and submission.submitted_by != current_user.id:
        raise HTTPException(
            403,
            detail={"code": "FORBIDDEN", "message": "본인 제출물만 수정할 수 있습니다."},
        )


async def list_submissions(
    db: AsyncSession,
    page: int = 1,
    size: int = 10,
) -> PagedResponse[SubmissionListItem]:
    base = select(Submission).where(Submission.deleted_at.is_(None))
    total: int = (await db.execute(select(func.count()).select_from(base.subquery()))).scalar_one()
    stmt = (
        base.options(selectinload(Submission.submitter))
        .order_by(Submission.created_at.desc())
        .offset((page - 1) * size)
        .limit(size)
    )
    rows = (await db.execute(stmt)).scalars().all()
    return PagedResponse(
        items=[SubmissionListItem.model_validate(r) for r in rows],
        total=total,
        page=page,
        size=size,
        pages=math.ceil(total / size) if total else 0,
    )


async def get_submission(db: AsyncSession, submission_id: int) -> SubmissionDetail:
    stmt = select(Submission).where(
        Submission.id == submission_id, Submission.deleted_at.is_(None)
    ).options(selectinload(Submission.submitter))
    submission = (await db.execute(stmt)).scalar_one_or_none()
    if not submission:
        raise HTTPException(
            404,
            detail={"code": "NOT_FOUND", "message": "제출물을 찾을 수 없습니다."},
        )
    return SubmissionDetail.model_validate(submission)


async def create_submission(
    db: AsyncSession,
    data: SubmissionCreate,
    submitter: User,
) -> SubmissionDetail:
    submission = Submission(
        title=data.title,
        description=data.description,
        team_name=data.team_name,
        service_url=data.service_url,
        youtube_url=data.youtube_url,
        github_url=data.github_url,
        thumbnail_url=data.thumbnail_url,
        submitted_by=submitter.id,
    )
    db.add(submission)
    await db.flush()
    await db.refresh(submission, ["submitter"])
    return SubmissionDetail.model_validate(submission)


async def update_submission(
    db: AsyncSession,
    submission_id: int,
    data: SubmissionUpdate,
    current_user: User,
) -> SubmissionDetail:
    stmt = select(Submission).where(
        Submission.id == submission_id, Submission.deleted_at.is_(None)
    ).options(selectinload(Submission.submitter))
    submission = (await db.execute(stmt)).scalar_one_or_none()
    if not submission:
        raise HTTPException(
            404,
            detail={"code": "NOT_FOUND", "message": "제출물을 찾을 수 없습니다."},
        )
    _assert_can_modify(submission, current_user)

    fields = data.model_fields_set
    if "title" in fields and data.title is not None:
        submission.title = data.title
    if "description" in fields:
        submission.description = data.description
    if "team_name" in fields and data.team_name is not None:
        submission.team_name = data.team_name
    if "service_url" in fields:
        submission.service_url = data.service_url
    if "youtube_url" in fields:
        submission.youtube_url = data.youtube_url
    if "github_url" in fields:
        submission.github_url = data.github_url
    if "thumbnail_url" in fields:
        submission.thumbnail_url = data.thumbnail_url

    await db.flush()
    await db.refresh(submission)
    return SubmissionDetail.model_validate(submission)


async def delete_submission(
    db: AsyncSession,
    submission_id: int,
    current_user: User,
) -> None:
    from datetime import datetime, timezone

    stmt = select(Submission).where(
        Submission.id == submission_id, Submission.deleted_at.is_(None)
    )
    submission = (await db.execute(stmt)).scalar_one_or_none()
    if not submission:
        raise HTTPException(
            404,
            detail={"code": "NOT_FOUND", "message": "제출물을 찾을 수 없습니다."},
        )
    _assert_can_modify(submission, current_user)
    submission.deleted_at = datetime.now(timezone.utc)
    await db.flush()


async def add_file(
    db: AsyncSession,
    submission_id: int,
    file_meta: FileAttachment,
    current_user: User,
) -> SubmissionDetail:
    stmt = select(Submission).where(
        Submission.id == submission_id, Submission.deleted_at.is_(None)
    ).options(selectinload(Submission.submitter))
    submission = (await db.execute(stmt)).scalar_one_or_none()
    if not submission:
        raise HTTPException(
            404,
            detail={"code": "NOT_FOUND", "message": "제출물을 찾을 수 없습니다."},
        )
    _assert_can_modify(submission, current_user)
    files: list = list(submission.files or [])
    files.append(file_meta.model_dump())
    submission.files = files
    await db.flush()
    await db.refresh(submission)
    return SubmissionDetail.model_validate(submission)


async def replace_file(
    db: AsyncSession,
    submission_id: int,
    file_index: int,
    file_meta: FileAttachment,
    current_user: User,
) -> tuple[SubmissionDetail, str]:
    stmt = select(Submission).where(
        Submission.id == submission_id, Submission.deleted_at.is_(None)
    ).options(selectinload(Submission.submitter))
    submission = (await db.execute(stmt)).scalar_one_or_none()
    if not submission:
        raise HTTPException(
            404,
            detail={"code": "NOT_FOUND", "message": "제출물을 찾을 수 없습니다."},
        )
    _assert_can_modify(submission, current_user)
    files: list = list(submission.files or [])
    if file_index < 0 or file_index >= len(files):
        raise HTTPException(
            404,
            detail={"code": "NOT_FOUND", "message": "해당 파일을 찾을 수 없습니다."},
        )
    old_url: str = files[file_index].get("url", "")
    files[file_index] = file_meta.model_dump()
    submission.files = files
    await db.flush()
    await db.refresh(submission)
    return SubmissionDetail.model_validate(submission), old_url


async def remove_file(
    db: AsyncSession,
    submission_id: int,
    file_index: int,
    current_user: User,
) -> tuple[SubmissionDetail, str]:
    stmt = select(Submission).where(
        Submission.id == submission_id, Submission.deleted_at.is_(None)
    ).options(selectinload(Submission.submitter))
    submission = (await db.execute(stmt)).scalar_one_or_none()
    if not submission:
        raise HTTPException(
            404,
            detail={"code": "NOT_FOUND", "message": "제출물을 찾을 수 없습니다."},
        )
    _assert_can_modify(submission, current_user)
    files: list = list(submission.files or [])
    if file_index < 0 or file_index >= len(files):
        raise HTTPException(
            404,
            detail={"code": "NOT_FOUND", "message": "해당 파일을 찾을 수 없습니다."},
        )
    old_url: str = files[file_index].get("url", "")
    files.pop(file_index)
    submission.files = files
    await db.flush()
    await db.refresh(submission)
    return SubmissionDetail.model_validate(submission), old_url
