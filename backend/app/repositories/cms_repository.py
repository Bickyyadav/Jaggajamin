from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.constants import PageStatus, PropertyStatus
from app.models.agent import Agent
from app.models.audit_log import AuditLog
from app.models.favorite import Favorite
from app.models.media import Media
from app.models.menu import Menu
from app.models.page import Page
from app.models.property import Property
from app.models.sidebar import SidebarItem
from app.models.site_setting import SiteSetting
from app.repositories.base import BaseRepository


class AgentRepository(BaseRepository[Agent]):
    def __init__(self) -> None:
        super().__init__(Agent)

    async def get_by_slug(self, db: AsyncSession, slug: str) -> Agent | None:
        stmt = select(Agent).where(Agent.slug == slug)
        return (await db.execute(stmt)).scalar_one_or_none()

    async def slug_exists(self, db: AsyncSession, slug: str, exclude_id: UUID | None = None) -> bool:
        stmt = select(Agent.id).where(Agent.slug == slug)
        if exclude_id is not None:
            stmt = stmt.where(Agent.id != exclude_id)
        return (await db.execute(stmt)).scalar_one_or_none() is not None

    async def list_agents(
        self,
        db: AsyncSession,
        *,
        active_only: bool = False,
        featured_only: bool = False,
        limit: int | None = None,
    ) -> list[Agent]:
        stmt = select(Agent)
        if active_only:
            stmt = stmt.where(Agent.is_active.is_(True))
        if featured_only:
            stmt = stmt.where(Agent.is_featured.is_(True))
        stmt = stmt.order_by(Agent.is_featured.desc(), Agent.name.asc())
        if limit is not None:
            stmt = stmt.limit(limit)
        return list((await db.execute(stmt)).scalars().all())


class FavoriteRepository(BaseRepository[Favorite]):
    def __init__(self) -> None:
        super().__init__(Favorite)

    async def get_by_user_and_property(
        self,
        db: AsyncSession,
        user_id: UUID,
        property_id: UUID,
    ) -> Favorite | None:
        stmt = select(Favorite).where(
            Favorite.user_id == user_id,
            Favorite.property_id == property_id,
        )
        return (await db.execute(stmt)).scalar_one_or_none()

    async def list_for_user(self, db: AsyncSession, user_id: UUID) -> list[Favorite]:
        stmt = (
            select(Favorite)
            .join(Favorite.property)
            .options(
                selectinload(Favorite.property).selectinload(Property.images),
                selectinload(Favorite.property).selectinload(Property.category),
                selectinload(Favorite.property).selectinload(Property.location),
                selectinload(Favorite.property).selectinload(Property.agent),
            )
            .where(
                Favorite.user_id == user_id,
                Property.deleted_at.is_(None),
                Property.status == PropertyStatus.PUBLISHED.value,
            )
            .order_by(Favorite.created_at.desc())
        )
        return list((await db.execute(stmt)).scalars().all())


class MenuRepository(BaseRepository[Menu]):
    def __init__(self) -> None:
        super().__init__(Menu)

    async def get_with_items(self, db: AsyncSession, menu_id: UUID) -> Menu | None:
        stmt = select(Menu).options(selectinload(Menu.items)).where(Menu.id == menu_id)
        return (await db.execute(stmt)).scalar_one_or_none()

    async def slug_exists(self, db: AsyncSession, slug: str, exclude_id: UUID | None = None) -> bool:
        stmt = select(Menu.id).where(Menu.slug == slug)
        if exclude_id is not None:
            stmt = stmt.where(Menu.id != exclude_id)
        return (await db.execute(stmt)).scalar_one_or_none() is not None

    async def list_menus(
        self,
        db: AsyncSession,
        *,
        active_only: bool = False,
        location: str | None = None,
    ) -> list[Menu]:
        stmt = select(Menu).options(selectinload(Menu.items))
        if active_only:
            stmt = stmt.where(Menu.is_active.is_(True))
        if location:
            stmt = stmt.where(Menu.location == location)
        stmt = stmt.order_by(Menu.location.asc(), Menu.name.asc())
        return list((await db.execute(stmt)).scalars().unique().all())


class SidebarRepository(BaseRepository[SidebarItem]):
    def __init__(self) -> None:
        super().__init__(SidebarItem)

    async def list_items(
        self,
        db: AsyncSession,
        *,
        visible_only: bool = False,
        position: str | None = None,
    ) -> list[SidebarItem]:
        stmt = select(SidebarItem)
        if visible_only:
            stmt = stmt.where(SidebarItem.is_visible.is_(True))
        if position:
            stmt = stmt.where(SidebarItem.position == position)
        stmt = stmt.order_by(SidebarItem.position.asc(), SidebarItem.sort_order.asc())
        return list((await db.execute(stmt)).scalars().all())


class PageRepository(BaseRepository[Page]):
    def __init__(self) -> None:
        super().__init__(Page)

    async def get_by_slug(
        self,
        db: AsyncSession,
        slug: str,
        *,
        published_only: bool = True,
    ) -> Page | None:
        stmt = select(Page).where(Page.slug == slug)
        if published_only:
            stmt = stmt.where(Page.status == PageStatus.PUBLISHED.value)
        return (await db.execute(stmt)).scalar_one_or_none()

    async def slug_exists(self, db: AsyncSession, slug: str, exclude_id: UUID | None = None) -> bool:
        stmt = select(Page.id).where(Page.slug == slug)
        if exclude_id is not None:
            stmt = stmt.where(Page.id != exclude_id)
        return (await db.execute(stmt)).scalar_one_or_none() is not None

    async def list_pages(self, db: AsyncSession) -> list[Page]:
        stmt = select(Page).order_by(Page.updated_at.desc())
        return list((await db.execute(stmt)).scalars().all())


class MediaRepository(BaseRepository[Media]):
    def __init__(self) -> None:
        super().__init__(Media)

    async def list_media(
        self,
        db: AsyncSession,
        *,
        folder: str | None = None,
        offset: int = 0,
        limit: int = 50,
    ) -> list[Media]:
        stmt = select(Media)
        if folder:
            stmt = stmt.where(Media.folder == folder)
        stmt = stmt.order_by(Media.created_at.desc()).offset(offset).limit(limit)
        return list((await db.execute(stmt)).scalars().all())


class SiteSettingRepository(BaseRepository[SiteSetting]):
    def __init__(self) -> None:
        super().__init__(SiteSetting)

    async def get_singleton(self, db: AsyncSession) -> SiteSetting | None:
        stmt = select(SiteSetting).order_by(SiteSetting.updated_at.asc()).limit(1)
        return (await db.execute(stmt)).scalar_one_or_none()


class AuditLogRepository(BaseRepository[AuditLog]):
    def __init__(self) -> None:
        super().__init__(AuditLog)
