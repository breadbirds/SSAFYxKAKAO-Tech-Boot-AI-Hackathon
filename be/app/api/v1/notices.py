import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, require_operator
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import PagedResponse
from app.schemas.notice import NoticeCreate, NoticeDetail, NoticeListItem, NoticeUpdate
from app.services import notice_service

router = APIRouter(tags=["notices"])


@router.get("/", response_model=PagedResponse[NoticeListItem])
async def list_notices(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
) -> PagedResponse[NoticeListItem]:
    return await notice_service.list_notices(db, page=page, size=size)


@router.get("/{notice_id}", response_model=NoticeDetail)
async def get_notice(
    notice_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
) -> NoticeDetail:
    return await notice_service.get_notice(db, notice_id)


@router.post("/", response_model=NoticeDetail, status_code=201)
async def create_notice(
    data: NoticeCreate,
    db: AsyncSession = Depends(get_db),
    operator: User = Depends(require_operator),
) -> NoticeDetail:
    return await notice_service.create_notice(db, data, operator)


@router.put("/{notice_id}", response_model=NoticeDetail)
async def update_notice(
    notice_id: uuid.UUID,
    data: NoticeUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_operator),
) -> NoticeDetail:
    return await notice_service.update_notice(db, notice_id, data)


@router.delete("/{notice_id}", status_code=204)
async def delete_notice(
    notice_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_operator),
) -> None:
    await notice_service.delete_notice(db, notice_id)
