from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class SiteSettingsUpdate(BaseModel):
    website_name: str | None = Field(default=None, min_length=2, max_length=150)
    tagline: str | None = Field(default=None, max_length=255)
    logo: str | None = Field(default=None, max_length=500)
    favicon: str | None = Field(default=None, max_length=500)
    contact_email: EmailStr | None = None
    phone: str | None = Field(default=None, max_length=50)
    whatsapp: str | None = Field(default=None, max_length=50)
    address: str | None = None
    social_links: dict[str, Any] | None = None
    footer_content: dict[str, Any] | None = None
    seo_defaults: dict[str, Any] | None = None
    search_config: dict[str, Any] | None = None


class SiteSettingsOut(BaseModel):
    id: UUID
    website_name: str
    tagline: str | None = None
    logo: str | None = None
    favicon: str | None = None
    contact_email: str | None = None
    phone: str | None = None
    whatsapp: str | None = None
    address: str | None = None
    social_links: dict[str, Any] = Field(default_factory=dict)
    footer_content: dict[str, Any] = Field(default_factory=dict)
    seo_defaults: dict[str, Any] = Field(default_factory=dict)
    search_config: dict[str, Any] = Field(default_factory=dict)
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
