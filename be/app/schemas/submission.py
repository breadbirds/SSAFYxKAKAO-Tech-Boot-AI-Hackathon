from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.notice import AuthorSchema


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
    id: int
    title: str
    team_name: str
    thumbnail_url: str | None = Field(default=None, description="대표 썸네일 URL. 별도로 설정하지 않으면 null입니다.")
    submitted_by: AuthorSchema = Field(validation_alias="submitter")
    created_at: datetime
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
        json_schema_extra={
            "example": {
                "id": 1,
                "title": "AI 기반 일정 관리 서비스",
                "team_name": "팀 클로드",
                "thumbnail_url": None,
                "submitted_by": {"id": 2, "name": "김철수"},
                "created_at": "2026-06-01T09:00:00+09:00",
            }
        },
    )


class SubmissionDetail(SubmissionListItem):
    description: str | None
    service_url: str | None
    files: list[FileAttachment]
    updated_at: datetime

    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
        json_schema_extra={
            "example": {
                "id": 1,
                "title": "AI 기반 일정 관리 서비스",
                "team_name": "팀 클로드",
                "description": "카카오 AI API를 활용한 자연어 기반 일정 관리 서비스입니다.",
                "service_url": "https://our-service.com",
                "thumbnail_url": None,
                "submitted_by": {"id": 2, "name": "김철수"},
                "files": [
                    {
                        "name": "발표자료.pdf",
                        "url": "/uploads/발표자료.pdf",
                        "size": 2048000,
                        "content_type": "application/pdf",
                    }
                ],
                "created_at": "2026-06-01T09:00:00+09:00",
                "updated_at": "2026-06-01T09:00:00+09:00",
            }
        },
    )
