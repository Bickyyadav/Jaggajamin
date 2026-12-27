import asyncio
from decimal import Decimal
from uuid import UUID

from sqlalchemy import asc, desc, func, or_, select
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession
from sqlalchemy.orm import joinedload, selectinload

from app.core.constants import PropertyStatus
from app.db.session import create_pooled_session_factory, run_with_pooled_session
from app.models.category import Category
from app.models.location import Location
from app.models.property import Property
from app.models.property_image import PropertyImage
from app.repositories.base import BaseRepository


class PropertyRepository(BaseRepository[Property]):
    def __init__(self) -> None:
        super().__init__(Property)

    def _base_query(self):
        return select(Property).options(
            joinedload(Property.category),
            joinedload(Property.location),
            joinedload(Property.agent),
            selectinload(Property.images),
        )

    async def get_by_id_full(
        self,
        db: AsyncSession,
        property_id: UUID,
        *,
        include_deleted: bool = False,
    ) -> Property | None:
        stmt = self._base_query().where(Property.id == property_id)
        if not include_deleted:
            stmt = stmt.where(Property.deleted_at.is_(None))
        return (await db.execute(stmt)).unique().scalar_one_or_none()

    async def get_by_slug(
        self,
        db: AsyncSession,
        slug: str,
        *,
        published_only: bool = True,
    ) -> Property | None:
        stmt = self._base_query().where(
            Property.slug == slug,
            Property.deleted_at.is_(None),
        )
        if published_only:
            stmt = stmt.where(Property.status == PropertyStatus.PUBLISHED.value)
        return (await db.execute(stmt)).unique().scalar_one_or_none()

    async def slug_exists(self, db: AsyncSession, slug: str, exclude_id: UUID | None = None) -> bool:
        stmt = select(Property.id).where(Property.slug == slug)
        if exclude_id is not None:
            stmt = stmt.where(Property.id != exclude_id)
        return (await db.execute(stmt)).scalar_one_or_none() is not None

    async def search_and_filter(
        self,
        db: AsyncSession,
        *,
        published_only: bool = True,
        keyword: str | None = None,
        property_type: str | None = None,
        listing_type: str | None = None,
        status_filter: str | None = None,
        province: str | None = None,
        district: str | None = None,
        municipality: str | None = None,
        category_slug: str | None = None,
        location_slug: str | None = None,
        agent_id: UUID | None = None,
        min_price: Decimal | None = None,
        max_price: Decimal | None = None,
        bedrooms: int | None = None,
        bathrooms: int | None = None,
        min_area: Decimal | None = None,
        max_area: Decimal | None = None,
        is_featured: bool | None = None,
        sort_by: str = "newest",
        offset: int = 0,
        limit: int = 12,
    ) -> tuple[list[Property], int]:
        conditions = [Property.deleted_at.is_(None)]

        if published_only:
            conditions.append(Property.status == PropertyStatus.PUBLISHED.value)
        elif status_filter:
            conditions.append(Property.status == status_filter)

        if keyword:
            pattern = f"%{keyword.strip()}%"
            conditions.append(
                or_(
                    Property.title.ilike(pattern),
                    Property.description.ilike(pattern),
                    Property.address.ilike(pattern),
                    Property.area_name.ilike(pattern),
                    Property.municipality.ilike(pattern),
                    Property.district.ilike(pattern),
                    Property.province.ilike(pattern),
                )
            )
        if property_type:
            conditions.append(Property.property_type.ilike(property_type.strip()))
        if listing_type:
            conditions.append(Property.listing_type.ilike(listing_type.strip()))
        if province:
            conditions.append(Property.province.ilike(province.strip()))
        if district:
            conditions.append(Property.district.ilike(district.strip()))
        if municipality:
            conditions.append(Property.municipality.ilike(municipality.strip()))
        if agent_id is not None:
            conditions.append(Property.agent_id == agent_id)
        if min_price is not None:
            conditions.append(Property.price >= min_price)
        if max_price is not None:
            conditions.append(Property.price <= max_price)
        if bedrooms is not None:
            conditions.append(Property.bedrooms >= bedrooms)
        if bathrooms is not None:
            conditions.append(Property.bathrooms >= bathrooms)
        if min_area is not None:
            conditions.append(
                or_(Property.land_area >= min_area, Property.built_area >= min_area)
            )
        if max_area is not None:
            conditions.append(
                or_(Property.land_area <= max_area, Property.built_area <= max_area)
            )
        if is_featured is not None:
            conditions.append(Property.is_featured.is_(is_featured))

        stmt = self._base_query()
        count_stmt = select(func.count(Property.id)).select_from(Property)

        if category_slug:
            stmt = stmt.join(Property.category)
            count_stmt = count_stmt.join(Property.category)
            conditions.append(Category.slug == category_slug.strip())

        if location_slug:
            stmt = stmt.join(Property.location)
            count_stmt = count_stmt.join(Property.location)
            conditions.append(Location.slug == location_slug.strip())

        stmt = stmt.where(*conditions)
        count_stmt = count_stmt.where(*conditions)

        sort_map = {
            "newest": desc(Property.created_at),
            "oldest": asc(Property.created_at),
            "price_asc": asc(Property.price),
            "price_desc": desc(Property.price),
            "featured": (desc(Property.is_featured), desc(Property.created_at)),
        }
        order_clause = sort_map.get(sort_by, desc(Property.created_at))
        if isinstance(order_clause, tuple):
            stmt = stmt.order_by(*order_clause)
        else:
            stmt = stmt.order_by(order_clause)

        stmt = stmt.offset(offset).limit(limit)
        bind = db.bind
        if isinstance(bind, AsyncEngine) and bind.dialect.name != "sqlite":
            session_factory = create_pooled_session_factory(bind)

            async def _fetch_items() -> list[Property]:
                return list((await db.execute(stmt)).scalars().unique().all())

            async def _fetch_count(session: AsyncSession) -> int:
                return int((await session.execute(count_stmt)).scalar_one())

            items, total = await asyncio.gather(
                _fetch_items(),
                run_with_pooled_session(session_factory, _fetch_count),
            )
            return items, total

        items = list((await db.execute(stmt)).scalars().unique().all())
        total = int((await db.execute(count_stmt)).scalar_one())
        return items, total

    async def get_featured(self, db: AsyncSession, limit: int = 8) -> list[Property]:
        stmt = (
            self._base_query()
            .where(
                Property.deleted_at.is_(None),
                Property.status == PropertyStatus.PUBLISHED.value,
                Property.is_featured.is_(True),
            )
            .order_by(desc(Property.published_at), desc(Property.created_at))
            .limit(limit)
        )
        return list((await db.execute(stmt)).scalars().unique().all())

    async def get_latest(self, db: AsyncSession, limit: int = 8) -> list[Property]:
        stmt = (
            self._base_query()
            .where(
                Property.deleted_at.is_(None),
                Property.status == PropertyStatus.PUBLISHED.value,
            )
            .order_by(desc(Property.published_at), desc(Property.created_at))
            .limit(limit)
        )
        return list((await db.execute(stmt)).scalars().unique().all())

    async def get_recent(self, db: AsyncSession, *, limit: int = 5) -> list[Property]:
        stmt = (
            self._base_query()
            .where(Property.deleted_at.is_(None))
            .order_by(desc(Property.created_at))
            .limit(limit)
        )
        return list((await db.execute(stmt)).scalars().unique().all())

    async def get_image_by_id(
        self,
        db: AsyncSession,
        property_id: UUID,
        image_id: UUID,
    ) -> PropertyImage | None:
        stmt = select(PropertyImage).where(
            PropertyImage.id == image_id,
            PropertyImage.property_id == property_id,
        )
        return (await db.execute(stmt)).scalar_one_or_none()
