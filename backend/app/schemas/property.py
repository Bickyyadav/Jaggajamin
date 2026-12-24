from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.constants import (
    AreaUnit,
    FacingDirection,
    FurnishingStatus,
    ListingType,
    OwnershipType,
    PropertyCondition,
    PropertyStatus,
    PropertyType,
)
from app.schemas.agent import AgentOut
from app.schemas.category import CategoryOut
from app.schemas.location import LocationOut


class PropertyImageCreate(BaseModel):
    image_url: str = Field(min_length=1, max_length=500)
    public_id: str | None = Field(default=None, max_length=255)
    alt_text: str | None = Field(default=None, max_length=255)
    is_primary: bool = False
    sort_order: int = 0


class PropertyImageUpdate(BaseModel):
    alt_text: str | None = Field(default=None, max_length=255)
    is_primary: bool | None = None
    sort_order: int | None = None


class PropertyImageReorderRequest(BaseModel):
    image_ids: list[UUID] = Field(min_length=1)


class PropertyImageOut(BaseModel):
    id: UUID
    property_id: UUID
    image_url: str
    public_id: str | None = None
    alt_text: str | None = None
    is_primary: bool
    sort_order: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PropertyBase(BaseModel):
    title: str = Field(min_length=3, max_length=255)
    slug: str | None = Field(default=None, max_length=280)
    description: str = Field(min_length=10)
    property_type: PropertyType
    listing_type: ListingType
    price: Decimal = Field(ge=0, max_digits=14, decimal_places=2)
    currency: str = Field(default="NPR", min_length=3, max_length=10)

    province: str = Field(min_length=2, max_length=100)
    district: str = Field(min_length=2, max_length=100)
    municipality: str = Field(min_length=2, max_length=120)
    area_name: str | None = Field(default=None, max_length=150)
    address: str = Field(min_length=2, max_length=300)
    latitude: Decimal | None = Field(default=None, ge=-90, le=90)
    longitude: Decimal | None = Field(default=None, ge=-180, le=180)

    bedrooms: int | None = Field(default=None, ge=0, le=100)
    bathrooms: int | None = Field(default=None, ge=0, le=100)
    kitchens: int | None = Field(default=None, ge=0, le=50)
    parking_spaces: int | None = Field(default=None, ge=0, le=100)

    land_area: Decimal | None = Field(default=None, ge=0)
    built_area: Decimal | None = Field(default=None, ge=0)
    land_area_unit: AreaUnit | str | None = Field(default=None, max_length=30)
    built_area_unit: AreaUnit | str | None = Field(default=None, max_length=30)

    property_condition: PropertyCondition | str | None = Field(default=None, max_length=50)
    furnishing_status: FurnishingStatus | str | None = Field(default=None, max_length=50)
    facing_direction: FacingDirection | str | None = Field(default=None, max_length=30)
    ownership_type: OwnershipType | str | None = Field(default=None, max_length=40)

    is_featured: bool = False
    is_verified: bool = False
    status: PropertyStatus = PropertyStatus.DRAFT

    category_id: UUID | None = None
    location_id: UUID | None = None
    agent_id: UUID | None = None

    @field_validator("currency")
    @classmethod
    def upper_currency(cls, v: str) -> str:
        return v.strip().upper() or "NPR"


class PropertyCreate(PropertyBase):
    images: list[PropertyImageCreate] = Field(default_factory=list)


class PropertyUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=255)
    slug: str | None = Field(default=None, max_length=280)
    description: str | None = Field(default=None, min_length=10)
    property_type: PropertyType | None = None
    listing_type: ListingType | None = None
    price: Decimal | None = Field(default=None, ge=0, max_digits=14, decimal_places=2)
    currency: str | None = Field(default=None, min_length=3, max_length=10)

    province: str | None = Field(default=None, min_length=2, max_length=100)
    district: str | None = Field(default=None, min_length=2, max_length=100)
    municipality: str | None = Field(default=None, min_length=2, max_length=120)
    area_name: str | None = Field(default=None, max_length=150)
    address: str | None = Field(default=None, min_length=2, max_length=300)
    latitude: Decimal | None = Field(default=None, ge=-90, le=90)
    longitude: Decimal | None = Field(default=None, ge=-180, le=180)

    bedrooms: int | None = Field(default=None, ge=0, le=100)
    bathrooms: int | None = Field(default=None, ge=0, le=100)
    kitchens: int | None = Field(default=None, ge=0, le=50)
    parking_spaces: int | None = Field(default=None, ge=0, le=100)

    land_area: Decimal | None = Field(default=None, ge=0)
    built_area: Decimal | None = Field(default=None, ge=0)
    land_area_unit: str | None = Field(default=None, max_length=30)
    built_area_unit: str | None = Field(default=None, max_length=30)

    property_condition: str | None = Field(default=None, max_length=50)
    furnishing_status: str | None = Field(default=None, max_length=50)
    facing_direction: str | None = Field(default=None, max_length=30)
    ownership_type: str | None = Field(default=None, max_length=40)

    is_featured: bool | None = None
    is_verified: bool | None = None
    status: PropertyStatus | None = None

    category_id: UUID | None = None
    location_id: UUID | None = None
    agent_id: UUID | None = None
    images: list[PropertyImageCreate] | None = None


class PropertyStatusUpdate(BaseModel):
    status: PropertyStatus


class PropertyFeaturedUpdate(BaseModel):
    is_featured: bool


class PropertyOut(BaseModel):
    id: UUID
    title: str
    slug: str
    description: str
    property_type: str
    listing_type: str
    price: Decimal
    currency: str

    province: str
    district: str
    municipality: str
    area_name: str | None = None
    address: str
    latitude: Decimal | None = None
    longitude: Decimal | None = None

    bedrooms: int | None = None
    bathrooms: int | None = None
    kitchens: int | None = None
    parking_spaces: int | None = None

    land_area: Decimal | None = None
    built_area: Decimal | None = None
    land_area_unit: str | None = None
    built_area_unit: str | None = None

    property_condition: str | None = None
    furnishing_status: str | None = None
    facing_direction: str | None = None
    ownership_type: str | None = None

    is_featured: bool
    is_verified: bool
    status: str
    published_at: datetime | None = None

    category_id: UUID | None = None
    location_id: UUID | None = None
    agent_id: UUID | None = None
    created_by: UUID | None = None

    category: CategoryOut | None = None
    location: LocationOut | None = None
    agent: AgentOut | None = None
    images: list[PropertyImageOut] = Field(default_factory=list)

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
