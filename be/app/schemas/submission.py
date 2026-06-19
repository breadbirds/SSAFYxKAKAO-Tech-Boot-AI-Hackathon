from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.common import FileAttachment
from app.schemas.notice import AuthorSchema


class SubmissionCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200, description="제출물 제목 (최대 200자)")
    description: str | None = Field(default=None, max_length=5000, description="제출물 설명 (최대 5000자). 선택 입력입니다.")
    team_name: str = Field(min_length=1, max_length=50, description="팀 이름 (최대 50자)")
    service_url: str | None = Field(default=None, max_length=500, description="서비스 URL (선택). 배포된 서비스 주소를 입력하세요.")
    youtube_url: str | None = Field(default=None, max_length=500, description="YouTube 시연 영상 URL (선택)")
    github_url: str | None = Field(default=None, max_length=500, description="GitHub 저장소 URL (선택)")
    thumbnail_url: str | None = Field(default=None, max_length=500, description="대표 썸네일 URL (선택)")

    @field_validator("title", "team_name", mode="before")
    @classmethod
    def strip_required(cls, v: str) -> str:
        return v.strip() if isinstance(v, str) else v

    @field_validator("description", "service_url", mode="before")
    @classmethod
    def strip_optional(cls, v: str | None) -> str | None:
        return v.strip() if isinstance(v, str) else v


class SubmissionUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200, description="변경할 제목. 전달하지 않으면 기존 값을 유지합니다.")
    description: str | None = Field(default=None, max_length=5000, description="변경할 설명. null을 명시적으로 전달하면 기존 값이 삭제됩니다.")
    team_name: str | None = Field(default=None, min_length=1, max_length=50, description="변경할 팀 이름. 전달하지 않으면 기존 값을 유지합니다.")
    service_url: str | None = Field(default=None, max_length=500, description="변경할 서비스 URL. null을 명시적으로 전달하면 기존 값이 삭제됩니다.")
    youtube_url: str | None = Field(default=None, max_length=500, description="변경할 YouTube URL. null을 명시적으로 전달하면 기존 값이 삭제됩니다.")
    github_url: str | None = Field(default=None, max_length=500, description="변경할 GitHub URL. null을 명시적으로 전달하면 기존 값이 삭제됩니다.")
    thumbnail_url: str | None = Field(default=None, max_length=500, description="변경할 썸네일 URL. null을 명시적으로 전달하면 기존 값이 삭제됩니다.")

    @field_validator("title", "team_name", mode="before")
    @classmethod
    def strip_required(cls, v: str | None) -> str | None:
        return v.strip() if isinstance(v, str) else v

    @field_validator("description", "service_url", mode="before")
    @classmethod
    def strip_optional(cls, v: str | None) -> str | None:
        return v.strip() if isinstance(v, str) else v


class SubmissionListItem(BaseModel):
    id: int = Field(description="제출물 ID")
    title: str = Field(description="제출물 제목")
    team_name: str = Field(description="팀 이름")
    thumbnail_url: str | None = Field(default=None, description="대표 썸네일 URL. 별도로 설정하지 않으면 null입니다.")
    files: list[FileAttachment] = Field(default_factory=list, description="첨부 파일 목록")
    submitted_by: AuthorSchema = Field(validation_alias="submitter", description="제출자 정보")
    created_at: datetime = Field(description="제출 시각")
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
    description: str | None = Field(description="제출물 설명")
    service_url: str | None = Field(description="배포된 서비스 URL")
    youtube_url: str | None = Field(description="YouTube 시연 영상 URL")
    github_url: str | None = Field(description="GitHub 저장소 URL")
    updated_at: datetime = Field(description="마지막 수정 시각")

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
