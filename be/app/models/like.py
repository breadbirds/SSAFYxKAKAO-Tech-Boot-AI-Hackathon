from datetime import datetime

from sqlalchemy import Integer, ForeignKey, Index, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import TIMESTAMP
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class Like(Base):
    __tablename__ = "likes"

    id: Mapped[int] = mapped_column(Integer(), primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(Integer(), ForeignKey("users.id"), nullable=False)
    submission_id: Mapped[int] = mapped_column(Integer(), ForeignKey("submissions.id"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), nullable=False, server_default=func.now()
    )

    user: Mapped["User"] = relationship("User", foreign_keys=[user_id])  # noqa: F821
    submission: Mapped["Submission"] = relationship("Submission", foreign_keys=[submission_id])  # noqa: F821

    __table_args__ = (
        UniqueConstraint("user_id", "submission_id", name="uq_likes_user_submission"),
        Index("ix_likes_submission_id", "submission_id"),
    )
