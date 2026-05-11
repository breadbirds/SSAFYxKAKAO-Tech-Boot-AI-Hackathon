from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.like import Like
from app.models.user import User
from app.schemas.like import LikeStatus


async def get_status(db: AsyncSession, submission_id: int, user: User | None) -> LikeStatus:
    count: int = (
        await db.execute(select(func.count()).where(Like.submission_id == submission_id))
    ).scalar_one()

    liked = False
    if user:
        existing = (
            await db.execute(
                select(Like).where(Like.user_id == user.id, Like.submission_id == submission_id)
            )
        ).scalar_one_or_none()
        liked = existing is not None

    return LikeStatus(liked=liked, count=count)


async def toggle(db: AsyncSession, submission_id: int, user: User) -> LikeStatus:
    existing = (
        await db.execute(
            select(Like).where(Like.user_id == user.id, Like.submission_id == submission_id)
        )
    ).scalar_one_or_none()

    if existing:
        await db.delete(existing)
        liked = False
    else:
        db.add(Like(user_id=user.id, submission_id=submission_id))
        liked = True

    await db.flush()

    count: int = (
        await db.execute(select(func.count()).where(Like.submission_id == submission_id))
    ).scalar_one()

    return LikeStatus(liked=liked, count=count)
