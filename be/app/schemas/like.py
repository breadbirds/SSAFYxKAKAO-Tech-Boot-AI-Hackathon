from pydantic import BaseModel, Field


class LikeStatus(BaseModel):
    liked: bool = Field(description="현재 사용자의 좋아요 여부 (비로그인 시 false)")
    count: int = Field(description="총 좋아요 수")
