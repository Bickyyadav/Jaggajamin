from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.homepage_section import HomepageSection
from app.repositories.base import BaseRepository


class HomepageRepository(BaseRepository[HomepageSection]):
    def __init__(self) -> None:
        super().__init__(HomepageSection)

    async def get_by_key(self, db: AsyncSession, section_key: str) -> HomepageSection | None:
        stmt = select(HomepageSection).where(HomepageSection.section_key == section_key)
        return (await db.execute(stmt)).scalar_one_or_none()

    async def list_sections(
        self,
        db: AsyncSession,
        *,
        enabled_only: bool = False,
    ) -> list[HomepageSection]:
        stmt = select(HomepageSection)
        if enabled_only:
            stmt = stmt.where(HomepageSection.is_enabled.is_(True))
        stmt = stmt.order_by(HomepageSection.sort_order.asc(), HomepageSection.created_at.asc())
        return list((await db.execute(stmt)).scalars().all())
