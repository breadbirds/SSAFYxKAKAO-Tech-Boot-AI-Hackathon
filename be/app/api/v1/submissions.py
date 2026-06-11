from typing import Annotated

from fastapi import APIRouter, Depends, File, Header, Query, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import PagedResponse
from app.schemas.submission import (
    FileAttachment,
    SubmissionCreate,
    SubmissionDetail,
    SubmissionListItem,
    SubmissionUpdate,
)
from app.services import s3_service, submission_service

router = APIRouter(tags=["submissions"])


@router.get(
    "/",
    summary="제출물 목록 조회",
    description="""
등록된 제출물 목록을 페이지 단위로 반환합니다. 로그인 없이 조회할 수 있습니다.

**페이지네이션**

- `page`: 페이지 번호 (1부터 시작, 기본값 1)
- `size`: 한 페이지에 포함할 항목 수 (기본값 10, 최대 100)

**응답 구조**

```json
{
  "items": [...],
  "total": 15,
  "page": 1,
  "size": 10,
  "pages": 2
}
```
""",
    response_model=PagedResponse[SubmissionListItem],
    responses={
        200: {"description": "조회 성공"},
    },
)
async def list_submissions(
    page: int = Query(1, ge=1, description="페이지 번호 (1부터 시작)"),
    size: int = Query(10, ge=1, le=100, description="페이지당 항목 수"),
    db: AsyncSession = Depends(get_db),
) -> PagedResponse[SubmissionListItem]:
    return await submission_service.list_submissions(db, page=page, size=size)


@router.get(
    "/{submission_id}",
    summary="제출물 상세 조회",
    description="""
제출물 ID로 상세 내용을 조회합니다. 로그인 없이 조회할 수 있습니다.

첨부 파일 목록(`files`)도 함께 반환됩니다.
""",
    response_model=SubmissionDetail,
    responses={
        200: {"description": "조회 성공"},
        404: {"description": "해당 제출물 없음 또는 삭제됨"},
    },
)
async def get_submission(
    submission_id: int,
    db: AsyncSession = Depends(get_db),
) -> SubmissionDetail:
    return await submission_service.get_submission(db, submission_id)


@router.post(
    "/",
    summary="제출물 등록",
    description="""
새 제출물을 등록합니다. **로그인이 필요합니다.**

**Idempotency-Key 헤더 필수**

요청마다 고유한 키를 헤더에 포함해야 합니다. 같은 키로 재시도하면 기존 응답을 그대로 돌려주고 중복 생성을 막습니다.

```
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000
```

파일 첨부는 별도의 `POST /{submission_id}/files` 엔드포인트를 사용하세요.

**rate limit**: 유저당 분당 5회
""",
    response_model=SubmissionDetail,
    status_code=201,
    responses={
        201: {"description": "등록 성공"},
        401: {"description": "로그인 필요"},
        422: {"description": "Idempotency-Key 헤더 누락 또는 유효하지 않은 요청 본문"},
        429: {"description": "요청 한도 초과 (분당 5회)"},
    },
)
async def create_submission(
    data: SubmissionCreate,
    idempotency_key: Annotated[str, Header(alias="Idempotency-Key", description="요청 중복 방지용 고유 키 (UUID 형식 권장). 같은 키로 재시도하면 기존 응답을 그대로 반환합니다.")],
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SubmissionDetail:
    return await submission_service.create_submission(db, data, current_user)


@router.put(
    "/{submission_id}",
    summary="제출물 수정",
    description="""
제출물 내용을 수정합니다. **본인 또는 OPERATOR만 수정할 수 있습니다.**

전달하지 않은 필드는 기존 값을 유지합니다(부분 업데이트).
""",
    response_model=SubmissionDetail,
    responses={
        200: {"description": "수정 성공"},
        401: {"description": "로그인 필요"},
        403: {"description": "본인 또는 OPERATOR가 아님"},
        404: {"description": "해당 제출물 없음 또는 삭제됨"},
    },
)
async def update_submission(
    submission_id: int,
    data: SubmissionUpdate,
    idempotency_key: Annotated[str, Header(alias="Idempotency-Key", description="요청 중복 방지용 고유 키 (UUID 형식 권장).")],
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SubmissionDetail:
    return await submission_service.update_submission(db, submission_id, data, current_user)


@router.delete(
    "/{submission_id}",
    summary="제출물 삭제",
    description="""
제출물을 삭제합니다. **본인 또는 OPERATOR만 삭제할 수 있습니다.**

삭제된 제출물은 목록 및 상세 조회에서 더 이상 노출되지 않습니다.
""",
    status_code=204,
    responses={
        204: {"description": "삭제 성공 (응답 본문 없음)"},
        401: {"description": "로그인 필요"},
        403: {"description": "본인 또는 OPERATOR가 아님"},
        404: {"description": "해당 제출물 없음 또는 삭제됨"},
    },
)
async def delete_submission(
    submission_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    await submission_service.delete_submission(db, submission_id, current_user)


@router.post(
    "/{submission_id}/files",
    summary="제출물에 파일 첨부",
    description="""
제출물에 파일을 첨부합니다. **본인 또는 OPERATOR만 첨부할 수 있습니다.**

`multipart/form-data` 형식으로 요청해야 합니다. 한 번에 파일 1개씩 업로드합니다.

```js
const formData = new FormData()
formData.append('file', fileInput.files[0])

fetch(`/api/v1/submissions/${id}/files`, {
  method: 'POST',
  body: formData,
  credentials: 'include',
})
```

업로드된 파일의 URL은 응답의 `files` 배열에서 확인할 수 있습니다.
S3 미설정 시 서버 로컬에 저장되며, `/uploads/{경로}` URL로 접근할 수 있습니다.

**파일 크기 제한**: 서버 기본값 적용 (별도 제한 없음)
""",
    response_model=SubmissionDetail,
    status_code=201,
    responses={
        201: {"description": "첨부 성공. 업데이트된 제출물 상세 정보를 반환합니다."},
        401: {"description": "로그인 필요"},
        403: {"description": "본인 또는 OPERATOR가 아님"},
        404: {"description": "해당 제출물 없음 또는 삭제됨"},
    },
)
async def upload_file(
    submission_id: int,
    idempotency_key: Annotated[str, Header(alias="Idempotency-Key", description="요청 중복 방지용 고유 키 (UUID 형식 권장).")],
    file: UploadFile = File(..., description="첨부할 파일"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SubmissionDetail:
    file_bytes = await file.read()
    s3_service.validate_file(file_bytes, file.filename or "upload")
    url = await s3_service.upload_file(
        file_bytes=file_bytes,
        original_filename=file.filename or "upload",
        content_type=file.content_type or "application/octet-stream",
    )
    file_meta = FileAttachment(
        name=file.filename or "upload",
        url=url,
        size=len(file_bytes),
        content_type=file.content_type or "application/octet-stream",
    )
    return await submission_service.add_file(db, submission_id, file_meta, current_user)


@router.put(
    "/{submission_id}/files/{file_index}",
    summary="첨부 파일 교체",
    description="""
특정 인덱스의 첨부 파일을 새 파일로 교체합니다. **본인 또는 OPERATOR만 수정할 수 있습니다.**

`file_index`는 `files` 배열의 0부터 시작하는 인덱스입니다.
""",
    response_model=SubmissionDetail,
    responses={
        200: {"description": "교체 성공. 업데이트된 제출물 상세 정보를 반환합니다."},
        401: {"description": "로그인 필요"},
        403: {"description": "본인 또는 OPERATOR가 아님"},
        404: {"description": "해당 제출물 또는 파일 없음"},
    },
)
async def replace_file(
    submission_id: int,
    file_index: int,
    idempotency_key: Annotated[str, Header(alias="Idempotency-Key", description="요청 중복 방지용 고유 키 (UUID 형식 권장).")],
    file: UploadFile = File(..., description="교체할 새 파일"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SubmissionDetail:
    file_bytes = await file.read()
    s3_service.validate_file(file_bytes, file.filename or "upload")
    new_url = await s3_service.upload_file(
        file_bytes=file_bytes,
        original_filename=file.filename or "upload",
        content_type=file.content_type or "application/octet-stream",
    )
    file_meta = FileAttachment(
        name=file.filename or "upload",
        url=new_url,
        size=len(file_bytes),
        content_type=file.content_type or "application/octet-stream",
    )
    result, old_url = await submission_service.replace_file(db, submission_id, file_index, file_meta, current_user)
    await s3_service.delete_file(old_url)
    return result


@router.delete(
    "/{submission_id}/files/{file_index}",
    summary="첨부 파일 삭제",
    description="""
특정 인덱스의 첨부 파일을 삭제합니다. **본인 또는 OPERATOR만 삭제할 수 있습니다.**

`file_index`는 `files` 배열의 0부터 시작하는 인덱스입니다.
""",
    response_model=SubmissionDetail,
    responses={
        200: {"description": "삭제 성공. 업데이트된 제출물 상세 정보를 반환합니다."},
        401: {"description": "로그인 필요"},
        403: {"description": "본인 또는 OPERATOR가 아님"},
        404: {"description": "해당 제출물 또는 파일 없음"},
    },
)
async def delete_file(
    submission_id: int,
    file_index: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SubmissionDetail:
    result, old_url = await submission_service.remove_file(db, submission_id, file_index, current_user)
    await s3_service.delete_file(old_url)
    return result
