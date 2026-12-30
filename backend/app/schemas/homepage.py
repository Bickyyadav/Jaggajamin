from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.core.constants import HomepageSectionType


# Typed content_json schemas per controlled section_type
class HeroBannerContent(BaseModel):
    show_overlay: bool = True
    autoplay_seconds: int = Field(default=5, ge=2, le=30)
    max_slides: int = Field(default=5, ge=1, le=20)


class SearchPropertiesContent(BaseModel):
    heading: str | None = None
    subheading: str | None = None
    placeholder: str = "Search by location, property title, or keyword..."
    show_property_type: bool = True
    show_listing_type: bool = True
    show_location: bool = True
    show_price_range: bool = True


class PropertyGridSectionContent(BaseModel):
    subtitle: str | None = None
    limit: int = Field(default=8, ge=1, le=24)
    view_all_label: str = "View All Properties"
    view_all_link: str = "/properties"


class PopularLocationsContent(BaseModel):
    subtitle: str | None = None
    limit: int = Field(default=8, ge=1, le=24)


class FeaturedAgentsContent(BaseModel):
    subtitle: str | None = None
    limit: int = Field(default=6, ge=1, le=20)


class PromotionalSectionContent(BaseModel):
    heading: str
    description: str | None = None
    image_url: str | None = None
    cta_text: str | None = None
    cta_link: str | None = None
    background_color: str | None = None


class TestimonialItem(BaseModel):
    name: str
    role: str | None = None
    quote: str
    avatar: str | None = None
    rating: int = Field(default=5, ge=1, le=5)


class PriceSnapshotItem(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    price: str = Field(min_length=1, max_length=80)
    slug: str = Field(default="", max_length=120)


class FeaturedCategoriesContent(BaseModel):
    subtitle: str | None = None
    price_snapshot: list[PriceSnapshotItem] = Field(default_factory=list)
    recommended_property_ids: list[str] = Field(default_factory=list)
    trending_property_ids: list[str] = Field(default_factory=list)


class TestimonialsContent(BaseModel):
    subtitle: str | None = None
    items: list[TestimonialItem] = Field(default_factory=list)


SECTION_CONTENT_SCHEMAS: dict[str, type[BaseModel]] = {
    HomepageSectionType.HERO_BANNER.value: HeroBannerContent,
    HomepageSectionType.FEATURED_CATEGORIES.value: FeaturedCategoriesContent,
    HomepageSectionType.SEARCH_PROPERTIES.value: SearchPropertiesContent,
    HomepageSectionType.FEATURED_PROPERTIES.value: PropertyGridSectionContent,
    HomepageSectionType.LATEST_PROPERTIES.value: PropertyGridSectionContent,
    HomepageSectionType.POPULAR_LOCATIONS.value: PopularLocationsContent,
    HomepageSectionType.FEATURED_AGENTS.value: FeaturedAgentsContent,
    HomepageSectionType.PROMOTIONAL_SECTION.value: PromotionalSectionContent,
    HomepageSectionType.TESTIMONIALS.value: TestimonialsContent,
}


def validate_section_content(section_type: str, content_json: dict[str, Any]) -> dict[str, Any]:
    """Validate and normalize content_json against the controlled section_type schema."""
    schema_cls = SECTION_CONTENT_SCHEMAS.get(section_type)
    if schema_cls is None:
        raise ValueError(f"Unsupported section_type: {section_type}")
    validated = schema_cls.model_validate(content_json or {})
    return validated.model_dump()


class HomepageSectionBase(BaseModel):
    section_key: str = Field(min_length=2, max_length=100)
    title: str = Field(min_length=2, max_length=200)
    section_type: HomepageSectionType
    content_json: dict[str, Any] = Field(default_factory=dict)
    is_enabled: bool = True
    sort_order: int = 0

    @model_validator(mode="after")
    def validate_content_for_type(self) -> "HomepageSectionBase":
        self.content_json = validate_section_content(self.section_type.value, self.content_json)
        return self


class HomepageSectionCreate(HomepageSectionBase):
    pass


class HomepageSectionUpdate(BaseModel):
    section_key: str | None = Field(default=None, min_length=2, max_length=100)
    title: str | None = Field(default=None, min_length=2, max_length=200)
    section_type: HomepageSectionType | None = None
    content_json: dict[str, Any] | None = None
    is_enabled: bool | None = None
    sort_order: int | None = None


class HomepageSectionReorderItem(BaseModel):
    id: UUID
    sort_order: int = Field(ge=0)


class HomepageSectionReorderRequest(BaseModel):
    sections: list[HomepageSectionReorderItem] = Field(min_length=1)


class HomepageSectionOut(BaseModel):
    id: UUID
    section_key: str
    title: str
    section_type: str
    content_json: dict[str, Any]
    is_enabled: bool
    sort_order: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
