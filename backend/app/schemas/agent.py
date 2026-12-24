from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class AgentBase(BaseModel):
    user_id: UUID | None = None
    name: str = Field(min_length=2, max_length=150)
    slug: str | None = Field(default=None, max_length=170)
    profile_image: str | None = Field(default=None, max_length=500)
    phone: str = Field(min_length=7, max_length=30)
    email: EmailStr
    bio: str | None = None
    designation: str | None = Field(default=None, max_length=120)
    social_links: dict[str, str] = Field(default_factory=dict)
    is_active: bool = True
    is_featured: bool = False

    @field_validator("name")
    @classmethod
    def clean_name(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Agent name cannot be empty")
        return cleaned

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: EmailStr) -> str:
        return str(v).strip().lower()


class AgentCreate(AgentBase):
    pass


class AgentUpdate(BaseModel):
    user_id: UUID | None = None
    name: str | None = Field(default=None, min_length=2, max_length=150)
    slug: str | None = Field(default=None, max_length=170)
    profile_image: str | None = Field(default=None, max_length=500)
    phone: str | None = Field(default=None, min_length=7, max_length=30)
    email: EmailStr | None = None
    bio: str | None = None
    designation: str | None = Field(default=None, max_length=120)
    social_links: dict[str, str] | None = None
    is_active: bool | None = None
    is_featured: bool | None = None


class AgentOut(BaseModel):
    id: UUID
    user_id: UUID | None = None
    name: str
    slug: str
    profile_image: str | None = None
    phone: str
    email: str
    bio: str | None = None
    designation: str | None = None
    social_links: dict[str, str] = Field(default_factory=dict)
    is_active: bool
    is_featured: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
