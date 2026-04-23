import math
import uuid

import bleach
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.notice import Notice
from app.models.user import User
from app.schemas.notice import NoticeCreate, NoticeDetail, NoticeListItem, NoticeUpdate
from app.schemas.common import PagedResponse

_ALLOWED_TAGS = ["p", "br", "strong", "em", "ul", "ol", "li", "a", "h2", "h3"]


def _sanitize(content: str) -> str:
    return bleach.clean(content, tags=_ALLOWED_TAGS, strip=True)


async def list_notices(
    db: AsyncSession,
    page: int = 1,
    size: int = 10,
) -> PagedResponse[NoticeListItem]:
    base = select(Notice).where(Notice.deleted_at.is_(None))

    total: int = (await db.execute(select(func.count()).select_from(base.subquery()))).scalar_one()

    stmt = (
        base.options(selectinload(Notice.creator))
        .order_by(Notice.is_pinned.desc(), Notice.created_at.desc())
        .offset((page - 1) * size)
        .limit(size)
    )
    rows = (await db.execute(stmt)).scalars().all()

    return PagedResponse(
        items=[NoticeListItem.model_validate(r) for r in rows],
        total=total,
        page=page,
        size=size,
        pages=math.ceil(total / size) if total else 0,
    )


async def get_notice(db: AsyncSession, notice_id: uuid.UUID) -> NoticeDetail:
    from fastapi import HTTPException

    stmt = (
        select(Notice)
        .where(Notice.id == notice_id, Notice.deleted_at.is_(None))
        .options(selectinload(Notice.creator))
    )
    notice = (await db.execute(stmt)).scalar_one_or_none()
    if not notice:
        raise HTTPException(404, detail={"code": "NOT_FOUND", "message": "공지사항을 찾을 수 없습니다."})

    return NoticeDetail.model_validate(notice)


async def create_notice(
    db: AsyncSession,
    data: NoticeCreate,
    creator: User,
) -> NoticeDetail:
    notice = Notice(
        title=data.title,
        content=_sanitize(data.content),
        is_pinned=data.is_pinned,
        created_by=creator.id,
    )
    db.add(notice)
    await db.flush()
    await db.refresh(notice, ["creator"])
    return NoticeDetail.model_validate(notice)


async def update_notice(
    db: AsyncSession,
    notice_id: uuid.UUID,
    data: NoticeUpdate,
) -> NoticeDetail:
    from fastapi import HTTPException

    stmt = (
        select(Notice)
        .where(Notice.id == notice_id, Notice.deleted_at.is_(None))
        .options(selectinload(Notice.creator))
    )
    notice = (await db.execute(stmt)).scalar_one_or_none()
    if not notice:
        raise HTTPException(404, detail={"code": "NOT_FOUND", "message": "공지사항을 찾을 수 없습니다."})

    if data.title is not None:
        notice.title = data.title
    if data.content is not None:
        notice.content = _sanitize(data.content)
    if data.is_pinned is not None:
        notice.is_pinned = data.is_pinned

    await db.flush()
    return NoticeDetail.model_validate(notice)


async def delete_notice(db: AsyncSession, notice_id: uuid.UUID) -> None:
    from datetime import datetime, timezone
    from fastapi import HTTPException

    stmt = select(Notice).where(Notice.id == notice_id, Notice.deleted_at.is_(None))
    notice = (await db.execute(stmt)).scalar_one_or_none()
    if not notice:
        raise HTTPException(404, detail={"code": "NOT_FOUND", "message": "공지사항을 찾을 수 없습니다."})

    notice.deleted_at = datetime.now(timezone.utc)
    await db.flush()
