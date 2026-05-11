from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.question import Question
from app.models.user import User
from app.schemas.question import QuestionDetail


def _load_opts():
    return [selectinload(Question.asker), selectinload(Question.answerer)]


async def list_questions(db: AsyncSession, submission_id: int) -> list[QuestionDetail]:
    stmt = (
        select(Question)
        .where(Question.submission_id == submission_id, Question.deleted_at.is_(None))
        .options(*_load_opts())
        .order_by(Question.created_at.asc())
    )
    rows = (await db.execute(stmt)).scalars().all()
    return [QuestionDetail.model_validate(r) for r in rows]


async def create_question(
    db: AsyncSession,
    submission_id: int,
    content: str,
    user: User,
) -> QuestionDetail:
    question = Question(submission_id=submission_id, user_id=user.id, content=content)
    db.add(question)
    await db.flush()
    await db.refresh(question, ["asker", "answerer"])
    return QuestionDetail.model_validate(question)


async def answer_question(
    db: AsyncSession,
    question_id: int,
    answer: str,
    operator: User,
) -> QuestionDetail:
    stmt = (
        select(Question)
        .where(Question.id == question_id, Question.deleted_at.is_(None))
        .options(*_load_opts())
    )
    question = (await db.execute(stmt)).scalar_one_or_none()
    if not question:
        raise HTTPException(404, detail={"code": "NOT_FOUND", "message": "질문을 찾을 수 없습니다."})

    question.answer = answer
    question.answered_by = operator.id
    question.answered_at = datetime.now(timezone.utc)
    await db.flush()
    await db.refresh(question)
    return QuestionDetail.model_validate(question)


async def delete_question(
    db: AsyncSession,
    question_id: int,
    user: User,
) -> None:
    stmt = select(Question).where(Question.id == question_id, Question.deleted_at.is_(None))
    question = (await db.execute(stmt)).scalar_one_or_none()
    if not question:
        raise HTTPException(404, detail={"code": "NOT_FOUND", "message": "질문을 찾을 수 없습니다."})

    if user.role != "OPERATOR" and question.user_id != user.id:
        raise HTTPException(403, detail={"code": "FORBIDDEN", "message": "본인 질문만 삭제할 수 있습니다."})

    question.deleted_at = datetime.now(timezone.utc)
    await db.flush()
