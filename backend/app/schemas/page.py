from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.core.constants import PageStatus


class PageBase(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    slug: str | None = Field(default=None, max_length=220)
    content: str = Field(min_length=1)
    meta_title: str | None = Field(default=None, max_length=200)
    meta_description: str | None = Field(default=None, max_length=500)
    status: PageStatus = PageStatus.DRAFT
    published_at: datetime | None = None


class PageCreate(PageBase):
    pass


class PageUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=200)
    slug: str | None = Field(default=None, max_length=220)
    content: str | None = Field(default=None, min_length=1)
    meta_title: str | None = Field(default=None, max_length=200)
    meta_description: str | None = Field(default=None, max_length=500)
    status: PageStatus | None = None
    published_at: datetime | None = None


class PageOut(BaseModel):
    id: UUID
    title: str
    slug: str
    content: str
    meta_title: str | None = None
    meta_description: str | None = None
    status: str
    published_at: datetime | None = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
