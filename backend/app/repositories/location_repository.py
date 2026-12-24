from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.location import Location
from app.repositories.base import BaseRepository


class LocationRepository(BaseRepository[Location]):
    def __init__(self) -> None:
        super().__init__(Location)

    async def get_by_slug(self, db: AsyncSession, slug: str) -> Location | None:
        stmt = select(Location).where(Location.slug == slug)
        return (await db.execute(stmt)).scalar_one_or_none()

    async def slug_exists(self, db: AsyncSession, slug: str, exclude_id: UUID | None = None) -> bool:
        stmt = select(Location.id).where(Location.slug == slug)
        if exclude_id is not None:
            stmt = stmt.where(Location.id != exclude_id)
        return (await db.execute(stmt)).scalar_one_or_none() is not None

    async def list_filtered(
        self,
        db: AsyncSession,
        *,
        active_only: bool = False,
        location_type: str | None = None,
        parent_id: UUID | None = None,
        popular_only: bool = False,
        limit: int | None = None,
    ) -> list[Location]:
        stmt = select(Location)
        if active_only:
            stmt = stmt.where(Location.is_active.is_(True))
        if location_type:
            stmt = stmt.where(Location.location_type == location_type)
        if parent_id is not None:
            stmt = stmt.where(Location.parent_id == parent_id)
        if popular_only:
            stmt = stmt.where(Location.is_popular.is_(True))
        stmt = stmt.order_by(Location.sort_order.asc(), Location.name.asc())
        if limit is not None:
            stmt = stmt.limit(limit)
        return list((await db.execute(stmt)).scalars().all())
