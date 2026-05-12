from typing import Annotated

from fastapi import APIRouter, Depends, Header
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, require_operator
from app.db.session import get_db
from app.models.user import User
from app.schemas.question import QuestionAnswer, QuestionCreate, QuestionDetail
from app.services import question_service

router = APIRouter(tags=["questions"])


@router.get(
    "/{submission_id}/questions",
    summary="질문 목록 조회",
    description="제출물에 달린 질문 목록을 반환합니다. 로그인 없이 조회할 수 있습니다.",
    response_model=list[QuestionDetail],
    responses={200: {"description": "조회 성공"}},
)
async def list_questions(
    submission_id: int,
    db: AsyncSession = Depends(get_db),
) -> list[QuestionDetail]:
    return await question_service.list_questions(db, submission_id)


@router.post(
    "/{submission_id}/questions",
    summary="질문 등록",
    description="제출물에 질문을 등록합니다. **로그인이 필요합니다.**",
    response_model=QuestionDetail,
    status_code=201,
    responses={
        201: {"description": "등록 성공"},
        401: {"description": "로그인 필요"},
        422: {"description": "Idempotency-Key 헤더 누락 또는 유효하지 않은 요청 본문"},
    },
)
async def create_question(
    submission_id: int,
    data: QuestionCreate,
    idempotency_key: Annotated[str, Header(alias="Idempotency-Key", description="요청 중복 방지용 고유 키 (UUID 형식 권장).")],
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> QuestionDetail:
    return await question_service.create_question(db, submission_id, data.content, current_user)


@router.put(
    "/{submission_id}/questions/{question_id}/answer",
    summary="질문 답변 등록/수정",
    description="질문에 답변을 등록하거나 수정합니다. **OPERATOR 권한이 필요합니다.**",
    response_model=QuestionDetail,
    responses={
        200: {"description": "답변 성공"},
        401: {"description": "로그인 필요"},
        403: {"description": "OPERATOR 권한 없음"},
        404: {"description": "해당 질문 없음"},
    },
)
async def answer_question(
    submission_id: int,
    question_id: int,
    data: QuestionAnswer,
    idempotency_key: Annotated[str, Header(alias="Idempotency-Key", description="요청 중복 방지용 고유 키 (UUID 형식 권장).")],
    db: AsyncSession = Depends(get_db),
    operator: User = Depends(require_operator),
) -> QuestionDetail:
    return await question_service.answer_question(db, question_id, data.answer, operator)


@router.delete(
    "/{submission_id}/questions/{question_id}",
    summary="질문 삭제",
    description="질문을 삭제합니다. **본인 또는 OPERATOR만 삭제할 수 있습니다.**",
    status_code=204,
    responses={
        204: {"description": "삭제 성공 (응답 본문 없음)"},
        401: {"description": "로그인 필요"},
        403: {"description": "본인 또는 OPERATOR가 아님"},
        404: {"description": "해당 질문 없음"},
    },
)
async def delete_question(
    submission_id: int,
    question_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    await question_service.delete_question(db, question_id, current_user)
