from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.category import Category
from app.repositories.base import BaseRepository


class CategoryRepository(BaseRepository[Category]):
    def __init__(self) -> None:
        super().__init__(Category)

    async def get_by_slug(self, db: AsyncSession, slug: str) -> Category | None:
        stmt = select(Category).where(Category.slug == slug)
        return (await db.execute(stmt)).scalar_one_or_none()

    async def get_by_name(self, db: AsyncSession, name: str) -> Category | None:
        stmt = select(Category).where(Category.name.ilike(name.strip()))
        return (await db.execute(stmt)).scalar_one_or_none()

    async def slug_exists(self, db: AsyncSession, slug: str, exclude_id: UUID | None = None) -> bool:
        stmt = select(Category.id).where(Category.slug == slug)
        if exclude_id is not None:
            stmt = stmt.where(Category.id != exclude_id)
        return (await db.execute(stmt)).scalar_one_or_none() is not None

    async def list_ordered(self, db: AsyncSession, *, active_only: bool = False) -> list[Category]:
        stmt = select(Category)
        if active_only:
            stmt = stmt.where(Category.is_active.is_(True))
        stmt = stmt.order_by(Category.sort_order.asc(), Category.name.asc())
        return list((await db.execute(stmt)).scalars().all())
