from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_permission
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import MessageResponse
from app.schemas.location import LocationCreate, LocationOut, LocationTreeOut, LocationUpdate
from app.services import location_service

router = APIRouter(prefix="/locations", tags=["Admin Locations"])


@router.get("", response_model=list[LocationOut])
async def list_locations(
    location_type: str | None = Query(default=None),
    parent_id: UUID | None = Query(default=None),
    _: User = Depends(require_permission("locations:manage")),
    db: AsyncSession = Depends(get_db),
) -> list[LocationOut]:
    return await location_service.list_locations(
        db,
        active_only=False,
        location_type=location_type,
        parent_id=parent_id,
    )


@router.get("/tree", response_model=list[LocationTreeOut])
async def get_location_tree(
    _: User = Depends(require_permission("locations:manage")),
    db: AsyncSession = Depends(get_db),
) -> list[LocationTreeOut]:
    return await location_service.get_location_tree(db, active_only=False)


@router.post("", response_model=LocationOut, status_code=status.HTTP_201_CREATED)
async def create_location(
    payload: LocationCreate,
    _: User = Depends(require_permission("locations:manage")),
    db: AsyncSession = Depends(get_db),
) -> LocationOut:
    return await location_service.create_location(db, payload)


@router.put("/{location_id}", response_model=LocationOut)
async def update_location(
    location_id: UUID,
    payload: LocationUpdate,
    _: User = Depends(require_permission("locations:manage")),
    db: AsyncSession = Depends(get_db),
) -> LocationOut:
    return await location_service.update_location(db, location_id, payload)


@router.delete("/{location_id}", response_model=MessageResponse)
async def delete_location(
    location_id: UUID,
    _: User = Depends(require_permission("locations:manage")),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    res = await location_service.delete_location(db, location_id)
    return MessageResponse(**res)
