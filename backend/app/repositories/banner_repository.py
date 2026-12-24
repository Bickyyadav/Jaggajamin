from datetime import datetime, timezone

from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.banner import Banner
from app.repositories.base import BaseRepository


class BannerRepository(BaseRepository[Banner]):
    def __init__(self) -> None:
        super().__init__(Banner)

    async def list_active_scheduled(self, db: AsyncSession) -> list[Banner]:
        now = datetime.now(timezone.utc)
        stmt = (
            select(Banner)
            .where(
                Banner.is_active.is_(True),
                or_(Banner.start_date.is_(None), Banner.start_date <= now),
                or_(Banner.end_date.is_(None), Banner.end_date >= now),
            )
            .order_by(Banner.sort_order.asc(), Banner.created_at.desc())
        )
        return list((await db.execute(stmt)).scalars().all())

    async def list_all_ordered(self, db: AsyncSession) -> list[Banner]:
        stmt = select(Banner).order_by(Banner.sort_order.asc(), Banner.created_at.desc())
        return list((await db.execute(stmt)).scalars().all())
