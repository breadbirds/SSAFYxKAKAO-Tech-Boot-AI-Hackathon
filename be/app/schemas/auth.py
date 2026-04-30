from pydantic import BaseModel, ConfigDict, Field


class UserResponse(BaseModel):
    id: int = Field(description="유저 ID")
    email: str = Field(description="이메일 주소. 카카오 비즈앱 미승인 시 {kakao_id}@kakao.com 형식일 수 있습니다.")
    name: str = Field(description="소셜 로그인에서 가져온 이름 또는 닉네임")
    profile_image: str | None = Field(description="프로필 이미지 URL. 없으면 null입니다.")
    role: str = Field(description="권한. PARTICIPANT(일반 참가자) 또는 OPERATOR(운영진)")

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
