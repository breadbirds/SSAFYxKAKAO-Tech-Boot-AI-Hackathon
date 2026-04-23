import uuid

from pydantic import BaseModel, ConfigDict


class UserResponse(BaseModel):
    id: uuid.UUID
    email: str
    name: str
    profile_image: str | None
    role: str

    model_config = ConfigDict(from_attributes=True)
