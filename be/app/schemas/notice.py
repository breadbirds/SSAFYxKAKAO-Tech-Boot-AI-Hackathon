from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.common import FileAttachment


class AuthorSchema(BaseModel):
    id: int
    name: str
    model_config = ConfigDict(from_attributes=True)


class NoticeCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200, description="공지사항 제목 (최대 200자)")
    content: str = Field(min_length=1, max_length=50000, description="공지사항 본문. HTML 태그 허용 (p, br, strong, em, ul, ol, li, a, h2, h3)")
    is_pinned: bool = Field(default=False, description="상단 고정 여부. true이면 목록 최상단에 노출됩니다.")

    @field_validator("title", "content", mode="before")
    @classmethod
    def strip_strings(cls, v: str) -> str:
        return v.strip() if isinstance(v, str) else v


class NoticeUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200, description="변경할 제목. 전달하지 않으면 기존 값을 유지합니다.")
    content: str | None = Field(default=None, min_length=1, max_length=50000, description="변경할 본문. 전달하지 않으면 기존 값을 유지합니다.")
    is_pinned: bool | None = Field(default=None, description="상단 고정 여부 변경. 전달하지 않으면 기존 값을 유지합니다.")

    @field_validator("title", "content", mode="before")
    @classmethod
    def strip_strings(cls, v: str | None) -> str | None:
        return v.strip() if isinstance(v, str) else v


class NoticeListItem(BaseModel):
    id: int = Field(description="공지사항 ID")
    title: str = Field(description="공지사항 제목")
    is_pinned: bool = Field(description="상단 고정 여부")
    files: list[FileAttachment] = Field(default_factory=list, description="첨부 파일 목록")
    created_by: AuthorSchema = Field(validation_alias="creator", description="작성자 정보")
    created_at: datetime = Field(description="작성 시각")
    updated_at: datetime = Field(description="마지막 수정 시각")
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
        json_schema_extra={
            "example": {
                "id": 1,
                "title": "해커톤 일정 안내",
                "is_pinned": True,
                "created_by": {"id": 1, "name": "운영진"},
                "created_at": "2026-06-01T09:00:00+09:00",
                "updated_at": "2026-06-01T09:00:00+09:00",
            }
        },
    )


class NoticeDetail(NoticeListItem):
    content: str = Field(description="공지사항 본문 (HTML)")

    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
        json_schema_extra={
            "example": {
                "id": 1,
                "title": "해커톤 일정 안내",
                "is_pinned": True,
                "content": "<p>6월 1일 오전 9시에 개회식이 시작됩니다.</p>",
                "created_by": {"id": 1, "name": "운영진"},
                "created_at": "2026-06-01T09:00:00+09:00",
                "updated_at": "2026-06-01T09:00:00+09:00",
            }
        },
    )
