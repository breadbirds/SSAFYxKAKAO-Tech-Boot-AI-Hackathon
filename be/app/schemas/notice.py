import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


class AuthorSchema(BaseModel):
    id: uuid.UUID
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
    id: uuid.UUID
    title: str
    is_pinned: bool
    created_by: AuthorSchema = Field(validation_alias="creator")
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)


class NoticeDetail(NoticeListItem):
    content: str
