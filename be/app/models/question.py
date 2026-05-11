from datetime import datetime

from sqlalchemy import Integer, ForeignKey, Index, Text, func
from sqlalchemy.dialects.postgresql import TIMESTAMP
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class Question(Base):
    __tablename__ = "questions"

    id: Mapped[int] = mapped_column(Integer(), primary_key=True, autoincrement=True)
    submission_id: Mapped[int] = mapped_column(Integer(), ForeignKey("submissions.id"), nullable=False)
    user_id: Mapped[int] = mapped_column(Integer(), ForeignKey("users.id"), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    answer: Mapped[str | None] = mapped_column(Text, nullable=True)
    answered_by: Mapped[int | None] = mapped_column(Integer(), ForeignKey("users.id"), nullable=True)
    answered_at: Mapped[datetime | None] = mapped_column(TIMESTAMP(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), nullable=False, server_default=func.now()
    )
    deleted_at: Mapped[datetime | None] = mapped_column(TIMESTAMP(timezone=True), nullable=True)

    asker: Mapped["User"] = relationship("User", foreign_keys=[user_id])  # noqa: F821
    answerer: Mapped["User | None"] = relationship("User", foreign_keys=[answered_by])  # noqa: F821
    submission: Mapped["Submission"] = relationship("Submission", foreign_keys=[submission_id])  # noqa: F821

    __table_args__ = (
        Index("ix_questions_submission_id", "submission_id"),
        Index("ix_questions_deleted_at", "deleted_at"),
    )
