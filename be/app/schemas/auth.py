from pydantic import BaseModel, ConfigDict, Field


class UserResponse(BaseModel):
    id: int
    email: str
    name: str
    profile_image: str | None
    role: str

    model_config = ConfigDict(
        from_attributes=True,
        json_schema_extra={
            "example": {
                "id": 1,
                "email": "user@kakao.com",
                "name": "김철수",
                "profile_image": "https://img1.kakaocdn.net/thumb/R640x640.q70/...",
                "role": "PARTICIPANT",
            }
        },
    )
