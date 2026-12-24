from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.constants import LocationType


class LocationBase(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    slug: str | None = Field(default=None, max_length=150)
    location_type: LocationType
    parent_id: UUID | None = None
    image: str | None = Field(default=None, max_length=500)
    is_active: bool = True
    is_popular: bool = False
    sort_order: int = 0

    @field_validator("name")
    @classmethod
    def clean_name(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Location name cannot be empty")
        return cleaned


class LocationCreate(LocationBase):
    pass


class LocationUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    slug: str | None = Field(default=None, max_length=150)
    location_type: LocationType | None = None
    parent_id: UUID | None = None
    image: str | None = Field(default=None, max_length=500)
    is_active: bool | None = None
    is_popular: bool | None = None
    sort_order: int | None = None


class LocationOut(BaseModel):
    id: UUID
    name: str
    slug: str
    location_type: str
    parent_id: UUID | None = None
    image: str | None = None
    is_active: bool
    is_popular: bool
    sort_order: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class LocationTreeOut(LocationOut):
    children: list["LocationTreeOut"] = Field(default_factory=list)
