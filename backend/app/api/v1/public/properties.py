from decimal import Decimal
from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas.common import PaginatedResponse
from app.schemas.property import PropertyOut
from app.services import property_service

router = APIRouter(prefix="/properties", tags=["Public Properties"])


def _common_filter_params(
    keyword: str | None = Query(default=None),
    property_type: str | None = Query(default=None),
    listing_type: str | None = Query(default=None),
    province: str | None = Query(default=None),
    district: str | None = Query(default=None),
    municipality: str | None = Query(default=None),
    category_slug: str | None = Query(default=None),
    location_slug: str | None = Query(default=None),
    agent_id: UUID | None = Query(default=None),
    min_price: Decimal | None = Query(default=None, ge=0),
    max_price: Decimal | None = Query(default=None, ge=0),
    bedrooms: int | None = Query(default=None, ge=0),
    bathrooms: int | None = Query(default=None, ge=0),
    min_area: Decimal | None = Query(default=None, ge=0),
    max_area: Decimal | None = Query(default=None, ge=0),
    is_featured: bool | None = Query(default=None),
    sort_by: str = Query(default="newest", pattern="^(newest|oldest|price_asc|price_desc|featured)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=12, ge=1, le=50),
) -> dict:
    return {
        "keyword": keyword,
        "property_type": property_type,
        "listing_type": listing_type,
        "province": province,
        "district": district,
        "municipality": municipality,
        "category_slug": category_slug,
        "location_slug": location_slug,
        "agent_id": agent_id,
        "min_price": min_price,
        "max_price": max_price,
        "bedrooms": bedrooms,
        "bathrooms": bathrooms,
        "min_area": min_area,
        "max_area": max_area,
        "is_featured": is_featured,
        "sort_by": sort_by,
        "page": page,
        "page_size": page_size,
    }


@router.get("", response_model=PaginatedResponse[PropertyOut])
async def list_properties(
    filters: dict = Depends(_common_filter_params),
    db: AsyncSession = Depends(get_db),
) -> PaginatedResponse[PropertyOut]:
    return await property_service.list_public_properties(db, **filters)


@router.get("/search", response_model=PaginatedResponse[PropertyOut])
async def search_properties(
    filters: dict = Depends(_common_filter_params),
    db: AsyncSession = Depends(get_db),
) -> PaginatedResponse[PropertyOut]:
    return await property_service.list_public_properties(db, **filters)


@router.get("/featured", response_model=list[PropertyOut])
async def get_featured_properties(
    limit: int = Query(default=8, ge=1, le=24),
    db: AsyncSession = Depends(get_db),
) -> list[PropertyOut]:
    return await property_service.get_featured_properties(db, limit=limit)


@router.get("/latest", response_model=list[PropertyOut])
async def get_latest_properties(
    limit: int = Query(default=8, ge=1, le=24),
    db: AsyncSession = Depends(get_db),
) -> list[PropertyOut]:
    return await property_service.get_latest_properties(db, limit=limit)


@router.get("/{slug}", response_model=PropertyOut)
async def get_property_detail(
    slug: str,
    db: AsyncSession = Depends(get_db),
) -> PropertyOut:
    return await property_service.get_public_property_by_slug(db, slug)
