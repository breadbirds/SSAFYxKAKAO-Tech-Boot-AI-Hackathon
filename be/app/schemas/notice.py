from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


class AuthorSchema(BaseModel):
    id: int
    name: str
    model_config = ConfigDict(from_attributes=True)


class NoticeCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    content: str = Field(min_length=1, max_length=50000)
    is_pinned: bool = False

    @field_validator("title", "content", mode="before")
    @classmethod
    def strip_strings(cls, v: str) -> str:
        return v.strip() if isinstance(v, str) else v


class NoticeUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    content: str | None = Field(default=None, min_length=1, max_length=50000)
    is_pinned: bool | None = None

    @field_validator("title", "content", mode="before")
    @classmethod
    def strip_strings(cls, v: str | None) -> str | None:
        return v.strip() if isinstance(v, str) else v


class NoticeListItem(BaseModel):
    id: int
    title: str
    is_pinned: bool
    created_by: AuthorSchema = Field(validation_alias="creator")
    created_at: datetime
    updated_at: datetime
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
    content: str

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
