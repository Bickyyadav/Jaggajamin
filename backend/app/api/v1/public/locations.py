from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas.location import LocationOut, LocationTreeOut
from app.services import location_service

router = APIRouter(prefix="/locations", tags=["Public Locations"])


@router.get("", response_model=list[LocationOut])
async def list_public_locations(
    location_type: str | None = Query(default=None),
    parent_id: UUID | None = Query(default=None),
    popular_only: bool = Query(default=False),
    db: AsyncSession = Depends(get_db),
) -> list[LocationOut]:
    return await location_service.list_locations(
        db,
        active_only=True,
        location_type=location_type,
        parent_id=parent_id,
        popular_only=popular_only,
    )


@router.get("/tree", response_model=list[LocationTreeOut])
async def get_public_location_tree(db: AsyncSession = Depends(get_db)) -> list[LocationTreeOut]:
    return await location_service.get_location_tree(db, active_only=True)


@router.get("/{slug}", response_model=LocationOut)
async def get_public_location(slug: str, db: AsyncSession = Depends(get_db)) -> LocationOut:
    return await location_service.get_location_by_slug(db, slug)
