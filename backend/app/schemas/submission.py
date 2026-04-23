import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


class FileAttachment(BaseModel):
    name: str
    url: str
    size: int
    content_type: str = "application/octet-stream"
    model_config = ConfigDict(from_attributes=True)


class SubmissionCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=5000)
    team_name: str = Field(min_length=1, max_length=50)
    service_url: str | None = Field(default=None, max_length=500)

    @field_validator("title", "team_name", mode="before")
    @classmethod
    def strip_required(cls, v: str) -> str:
        return v.strip() if isinstance(v, str) else v

    @field_validator("description", "service_url", mode="before")
    @classmethod
    def strip_optional(cls, v: str | None) -> str | None:
        return v.strip() if isinstance(v, str) else v


class SubmissionUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=5000)
    team_name: str | None = Field(default=None, min_length=1, max_length=50)
    service_url: str | None = Field(default=None, max_length=500)

    @field_validator("title", "team_name", mode="before")
    @classmethod
    def strip_required(cls, v: str | None) -> str | None:
        return v.strip() if isinstance(v, str) else v

    @field_validator("description", "service_url", mode="before")
    @classmethod
    def strip_optional(cls, v: str | None) -> str | None:
        return v.strip() if isinstance(v, str) else v


class SubmissionListItem(BaseModel):
    id: uuid.UUID
    title: str
    team_name: str
    thumbnail_url: str | None
    submitted_by: uuid.UUID
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class SubmissionDetail(SubmissionListItem):
    description: str | None
    service_url: str | None
    files: list[FileAttachment]
    updated_at: datetime
