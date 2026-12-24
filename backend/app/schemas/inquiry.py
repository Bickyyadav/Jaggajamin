from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.core.constants import InquiryStatus, InquiryType


class InquiryCreatePublic(BaseModel):
    property_id: UUID | None = None
    assigned_agent_id: UUID | None = None
    customer_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: str = Field(min_length=7, max_length=30)
    message: str = Field(min_length=5, max_length=3000)
    inquiry_type: InquiryType = InquiryType.PROPERTY_INQUIRY

    @field_validator("customer_name", "phone", "message")
    @classmethod
    def strip_text(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank")
        return cleaned

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: EmailStr) -> str:
        return str(v).strip().lower()


class InquiryStatusUpdate(BaseModel):
    status: InquiryStatus
    admin_notes: str | None = Field(default=None, max_length=2000)


class InquiryAssignAgent(BaseModel):
    assigned_agent_id: UUID | None = None


class InquiryPropertySummary(BaseModel):
    id: UUID
    title: str
    slug: str

    model_config = ConfigDict(from_attributes=True)


class InquiryAgentSummary(BaseModel):
    id: UUID
    name: str
    slug: str
    phone: str
    email: str

    model_config = ConfigDict(from_attributes=True)


class InquiryOut(BaseModel):
    id: UUID
    property_id: UUID | None = None
    user_id: UUID | None = None
    customer_name: str
    email: str
    phone: str
    message: str
    inquiry_type: str
    status: str
    assigned_agent_id: UUID | None = None
    admin_notes: str | None = None
    property: InquiryPropertySummary | None = None
    assigned_agent: InquiryAgentSummary | None = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
