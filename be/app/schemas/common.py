from typing import Generic, TypeVar

from pydantic import BaseModel, ConfigDict, Field

T = TypeVar("T")


class PagedResponse(BaseModel, Generic[T]):
    items: list[T]
    total: int
    page: int
    size: int
    pages: int


class FileAttachment(BaseModel):
    name: str = Field(description="파일 이름")
    url: str = Field(description="파일 접근 URL")
    size: int = Field(description="파일 크기 (바이트)")
    content_type: str = Field(default="application/octet-stream", description="MIME 타입 (예: image/png, application/pdf)")
    model_config = ConfigDict(from_attributes=True)
