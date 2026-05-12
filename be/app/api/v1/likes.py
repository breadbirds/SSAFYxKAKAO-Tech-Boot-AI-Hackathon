from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user
from app.core.security import verify_token
from app.db.session import get_db
from app.models.user import User
from app.schemas.like import LikeStatus
from app.services import like_service

router = APIRouter(tags=["likes"])


async def _optional_user(request: Request, db: AsyncSession = Depends(get_db)) -> User | None:
    token = request.cookies.get("access_token")
    if not token:
        return None
    payload = verify_token(token, token_type="access")
    if not payload:
        return None
    return await db.get(User, int(payload["sub"]))


@router.get(
    "/{submission_id}/likes",
    summary="좋아요 현황 조회",
    description="제출물의 총 좋아요 수와 현재 사용자의 좋아요 여부를 반환합니다. 비로그인 시 `liked`는 항상 false입니다.",
    response_model=LikeStatus,
    responses={200: {"description": "조회 성공"}},
)
async def get_likes(
    submission_id: int,
    db: AsyncSession = Depends(get_db),
    user: User | None = Depends(_optional_user),
) -> LikeStatus:
    return await like_service.get_status(db, submission_id, user)


@router.post(
    "/{submission_id}/likes",
    summary="좋아요 토글",
    description="좋아요를 누르거나 취소합니다. **로그인이 필요합니다.** 이미 좋아요한 상태면 취소, 아니면 추가합니다.",
    response_model=LikeStatus,
    responses={
        200: {"description": "토글 성공"},
        401: {"description": "로그인 필요"},
    },
)
async def toggle_like(
    submission_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> LikeStatus:
    return await like_service.toggle(db, submission_id, current_user)
