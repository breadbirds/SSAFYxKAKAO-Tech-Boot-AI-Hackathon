from typing import Annotated

from fastapi import APIRouter, Depends, Header, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, require_operator
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import PagedResponse
from app.schemas.notice import NoticeCreate, NoticeDetail, NoticeListItem, NoticeUpdate
from app.services import notice_service

router = APIRouter(tags=["notices"])


@router.get(
    "/",
    summary="공지사항 목록 조회",
    description="""
공지사항 목록을 페이지 단위로 반환합니다. 로그인 없이 조회할 수 있습니다.

**페이지네이션**

- `page`: 페이지 번호 (1부터 시작, 기본값 1)
- `size`: 한 페이지에 포함할 항목 수 (기본값 10, 최대 100)

**응답 구조**

```json
{
  "items": [...],
  "total": 42,
  "page": 1,
  "size": 10,
  "pages": 5
}
```
""",
    response_model=PagedResponse[NoticeListItem],
    responses={
        200: {"description": "조회 성공"},
    },
)
async def list_notices(
    page: int = Query(1, ge=1, description="페이지 번호 (1부터 시작)"),
    size: int = Query(10, ge=1, le=100, description="페이지당 항목 수"),
    db: AsyncSession = Depends(get_db),
) -> PagedResponse[NoticeListItem]:
    return await notice_service.list_notices(db, page=page, size=size)


@router.get(
    "/{notice_id}",
    summary="공지사항 상세 조회",
    description="""
공지사항 ID로 상세 내용을 조회합니다. 로그인 없이 조회할 수 있습니다.
""",
    response_model=NoticeDetail,
    responses={
        200: {"description": "조회 성공"},
        404: {"description": "해당 공지사항 없음"},
    },
)
async def get_notice(
    notice_id: int,
    db: AsyncSession = Depends(get_db),
) -> NoticeDetail:
    return await notice_service.get_notice(db, notice_id)


@router.post(
    "/",
    summary="공지사항 작성",
    description="""
새 공지사항을 작성합니다. **OPERATOR 권한이 필요합니다.**

**Idempotency-Key 헤더 필수**

네트워크 오류 등으로 동일 요청을 재시도할 때 중복 생성을 막기 위해 요청마다 고유한 키를 헤더에 포함해야 합니다.

```
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000
```

같은 키로 재시도하면 서버가 기존 응답을 그대로 돌려주고 DB에 다시 저장하지 않습니다.
""",
    response_model=NoticeDetail,
    status_code=201,
    responses={
        201: {"description": "작성 성공"},
        401: {"description": "로그인 필요"},
        403: {"description": "OPERATOR 권한 없음"},
        422: {"description": "Idempotency-Key 헤더 누락 또는 유효하지 않은 요청 본문"},
    },
)
async def create_notice(
    data: NoticeCreate,
    idempotency_key: Annotated[str, Header(alias="Idempotency-Key", description="요청 중복 방지용 고유 키 (UUID 형식 권장). 같은 키로 재시도하면 기존 응답을 그대로 반환합니다.")],
    db: AsyncSession = Depends(get_db),
    operator: User = Depends(require_operator),
) -> NoticeDetail:
    return await notice_service.create_notice(db, data, operator)


@router.put(
    "/{notice_id}",
    summary="공지사항 수정",
    description="""
공지사항 내용을 수정합니다. **OPERATOR 권한이 필요합니다.**

전달하지 않은 필드는 기존 값을 유지합니다(부분 업데이트).
""",
    response_model=NoticeDetail,
    responses={
        200: {"description": "수정 성공"},
        401: {"description": "로그인 필요"},
        403: {"description": "OPERATOR 권한 없음"},
        404: {"description": "해당 공지사항 없음"},
    },
)
async def update_notice(
    notice_id: int,
    data: NoticeUpdate,
    idempotency_key: Annotated[str, Header(alias="Idempotency-Key", description="요청 중복 방지용 고유 키 (UUID 형식 권장).")],
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_operator),
) -> NoticeDetail:
    return await notice_service.update_notice(db, notice_id, data)


@router.delete(
    "/{notice_id}",
    summary="공지사항 삭제",
    description="""
공지사항을 삭제합니다. **OPERATOR 권한이 필요합니다.**

삭제된 공지사항은 목록 및 상세 조회에서 더 이상 노출되지 않습니다.
""",
    status_code=204,
    responses={
        204: {"description": "삭제 성공 (응답 본문 없음)"},
        401: {"description": "로그인 필요"},
        403: {"description": "OPERATOR 권한 없음"},
        404: {"description": "해당 공지사항 없음"},
    },
)
async def delete_notice(
    notice_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_operator),
) -> None:
    await notice_service.delete_notice(db, notice_id)
