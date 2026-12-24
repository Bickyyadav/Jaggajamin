from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import BadRequestException, ConflictException, NotFoundException
from app.models.location import Location
from app.repositories.location_repository import LocationRepository
from app.schemas.location import LocationCreate, LocationOut, LocationTreeOut, LocationUpdate
from app.utils.slug import generate_unique_slug, slugify

location_repo = LocationRepository()


async def list_locations(
    db: AsyncSession,
    *,
    active_only: bool = True,
    location_type: str | None = None,
    parent_id: UUID | None = None,
    popular_only: bool = False,
) -> list[LocationOut]:
    items = await location_repo.list_filtered(
        db,
        active_only=active_only,
        location_type=location_type,
        parent_id=parent_id,
        popular_only=popular_only,
    )
    return [LocationOut.model_validate(loc) for loc in items]


async def get_location_tree(db: AsyncSession, *, active_only: bool = True) -> list[LocationTreeOut]:
    items = await location_repo.list_filtered(db, active_only=active_only)
    nodes = {
        loc.id: LocationTreeOut(**LocationOut.model_validate(loc).model_dump(), children=[])
        for loc in items
    }
    roots: list[LocationTreeOut] = []
    for loc in items:
        node = nodes[loc.id]
        if loc.parent_id and loc.parent_id in nodes:
            nodes[loc.parent_id].children.append(node)
        else:
            roots.append(node)
    return roots


async def get_location_by_slug(db: AsyncSession, slug: str) -> LocationOut:
    loc = await location_repo.get_by_slug(db, slug)
    if loc is None or not loc.is_active:
        raise NotFoundException("Location not found")
    return LocationOut.model_validate(loc)


async def create_location(db: AsyncSession, payload: LocationCreate) -> LocationOut:
    if payload.parent_id is not None:
        parent = await location_repo.get_by_id(db, payload.parent_id)
        if parent is None:
            raise BadRequestException("Parent location does not exist")

    if payload.slug:
        slug = slugify(payload.slug)
        if await location_repo.slug_exists(db, slug):
            raise ConflictException("A location with this slug already exists")
    else:
        slug = await generate_unique_slug(
            payload.name,
            lambda s, eid=None: location_repo.slug_exists(db, s, eid),
        )

    loc = Location(
        name=payload.name,
        slug=slug,
        location_type=payload.location_type.value,
        parent_id=payload.parent_id,
        image=payload.image,
        is_active=payload.is_active,
        is_popular=payload.is_popular,
        sort_order=payload.sort_order,
    )
    db.add(loc)
    await db.commit()
    await db.refresh(loc)
    return LocationOut.model_validate(loc)


async def update_location(
    db: AsyncSession,
    location_id: UUID,
    payload: LocationUpdate,
) -> LocationOut:
    loc = await location_repo.get_by_id(db, location_id)
    if loc is None:
        raise NotFoundException("Location not found")

    data = payload.model_dump(exclude_unset=True)
    if "parent_id" in data and data["parent_id"] is not None:
        if data["parent_id"] == location_id:
            raise BadRequestException("Location cannot be its own parent")
        parent = await location_repo.get_by_id(db, data["parent_id"])
        if parent is None:
            raise BadRequestException("Parent location does not exist")

    if "slug" in data and data["slug"]:
        new_slug = slugify(data["slug"])
        if await location_repo.slug_exists(db, new_slug, exclude_id=location_id):
            raise ConflictException("Location slug already exists")
        data["slug"] = new_slug

    if "location_type" in data and data["location_type"] is not None:
        val = data["location_type"]
        data["location_type"] = str(val.value if hasattr(val, "value") else val)

    for field, value in data.items():
        setattr(loc, field, value)

    await db.commit()
    await db.refresh(loc)
    return LocationOut.model_validate(loc)


async def delete_location(db: AsyncSession, location_id: UUID) -> dict[str, str]:
    loc = await location_repo.get_by_id(db, location_id)
    if loc is None:
        raise NotFoundException("Location not found")
    await db.delete(loc)
    await db.commit()
    return {"message": "Location deleted successfully"}
