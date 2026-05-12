from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.notice import AuthorSchema


class QuestionCreate(BaseModel):
    content: str = Field(min_length=1, max_length=500, description="질문 내용 (최대 500자)")

    @field_validator("content", mode="before")
    @classmethod
    def strip_content(cls, v: str) -> str:
        return v.strip() if isinstance(v, str) else v


class QuestionAnswer(BaseModel):
    answer: str = Field(min_length=1, max_length=2000, description="답변 내용 (최대 2000자)")

    @field_validator("answer", mode="before")
    @classmethod
    def strip_answer(cls, v: str) -> str:
        return v.strip() if isinstance(v, str) else v


class QuestionDetail(BaseModel):
    id: int = Field(description="질문 ID")
    submission_id: int = Field(description="제출물 ID")
    content: str = Field(description="질문 내용")
    answer: str | None = Field(description="답변 내용. 미답변 시 null")
    asked_by: AuthorSchema = Field(validation_alias="asker", description="질문 작성자")
    answered_by: AuthorSchema | None = Field(validation_alias="answerer", description="답변 작성자. 미답변 시 null")
    answered_at: datetime | None = Field(description="답변 등록 시각. 미답변 시 null")
    created_at: datetime = Field(description="질문 등록 시각")
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)
