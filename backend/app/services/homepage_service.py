import asyncio
from collections.abc import Awaitable, Callable
from typing import TypeVar
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker

from app.core.exceptions import BadRequestException, ConflictException, NotFoundException
from app.models.homepage_section import HomepageSection
from app.repositories.banner_repository import BannerRepository
from app.repositories.category_repository import CategoryRepository
from app.repositories.cms_repository import AgentRepository, MenuRepository, SiteSettingRepository
from app.repositories.homepage_repository import HomepageRepository
from app.repositories.location_repository import LocationRepository
from app.repositories.property_repository import PropertyRepository
from app.schemas.agent import AgentOut
from app.schemas.banner import BannerOut
from app.schemas.category import CategoryOut
from app.schemas.dashboard import PublicHomepageResponse
from app.schemas.homepage import (
    HomepageSectionCreate,
    HomepageSectionOut,
    HomepageSectionReorderRequest,
    HomepageSectionUpdate,
    validate_section_content,
)
from app.schemas.location import LocationOut
from app.schemas.menu import MenuOut
from app.schemas.property import PropertyOut
from app.schemas.settings import SiteSettingsOut

homepage_repo = HomepageRepository()
banner_repo = BannerRepository()
property_repo = PropertyRepository()
location_repo = LocationRepository()
category_repo = CategoryRepository()
agent_repo = AgentRepository()
menu_repo = MenuRepository()
settings_repo = SiteSettingRepository()


async def list_homepage_sections(
    db: AsyncSession,
    *,
    enabled_only: bool = False,
) -> list[HomepageSectionOut]:
    sections = await homepage_repo.list_sections(db, enabled_only=enabled_only)
    return [HomepageSectionOut.model_validate(s) for s in sections]


async def create_homepage_section(
    db: AsyncSession,
    payload: HomepageSectionCreate,
) -> HomepageSectionOut:
    existing = await homepage_repo.get_by_key(db, payload.section_key)
    if existing is not None:
        raise ConflictException("A homepage section with this section_key already exists")

    section = HomepageSection(
        section_key=payload.section_key.strip(),
        title=payload.title.strip(),
        section_type=payload.section_type.value,
        content_json=payload.content_json,
        is_enabled=payload.is_enabled,
        sort_order=payload.sort_order,
    )
    db.add(section)
    await db.commit()
    await db.refresh(section)
    return HomepageSectionOut.model_validate(section)


async def update_homepage_section(
    db: AsyncSession,
    section_id: UUID,
    payload: HomepageSectionUpdate,
) -> HomepageSectionOut:
    section = await homepage_repo.get_by_id(db, section_id)
    if section is None:
        raise NotFoundException("Homepage section not found")

    data = payload.model_dump(exclude_unset=True)
    if "section_key" in data and data["section_key"] != section.section_key:
        existing = await homepage_repo.get_by_key(db, data["section_key"])
        if existing is not None:
            raise ConflictException("section_key is already in use")

    target_type = (
        data["section_type"].value
        if "section_type" in data and data["section_type"] is not None
        else section.section_type
    )
    if "section_type" in data and data["section_type"] is not None:
        data["section_type"] = target_type

    if "content_json" in data or "section_type" in data:
        raw_content = data.get("content_json", section.content_json)
        try:
            data["content_json"] = validate_section_content(target_type, raw_content)
        except Exception as exc:
            raise BadRequestException(f"Invalid content_json for section_type '{target_type}': {exc}") from exc

    for field, value in data.items():
        setattr(section, field, value)

    await db.commit()
    await db.refresh(section)
    return HomepageSectionOut.model_validate(section)


async def delete_homepage_section(db: AsyncSession, section_id: UUID) -> dict[str, str]:
    section = await homepage_repo.get_by_id(db, section_id)
    if section is None:
        raise NotFoundException("Homepage section not found")
    await db.delete(section)
    await db.commit()
    return {"message": "Homepage section deleted successfully"}


async def reorder_homepage_sections(
    db: AsyncSession,
    payload: HomepageSectionReorderRequest,
) -> list[HomepageSectionOut]:
    sections = await homepage_repo.list_sections(db, enabled_only=False)
    section_map = {sec.id: sec for sec in sections}
    for item in payload.sections:
        if item.id in section_map:
            section_map[item.id].sort_order = item.sort_order

    await db.commit()
    reloaded = await homepage_repo.list_sections(db, enabled_only=False)
    return [HomepageSectionOut.model_validate(s) for s in reloaded]


T = TypeVar("T")


def _serialize_public_menus(menus) -> list[MenuOut]:
    public_menus: list[MenuOut] = []
    for menu in menus:
        menu_out = MenuOut.model_validate(menu)
        menu_out.items = [item for item in menu_out.items if item.is_visible]
        public_menus.append(menu_out)
    return public_menus


async def _fetch_featured_group(db: AsyncSession) -> list[PropertyOut]:
    props = await property_repo.get_featured(db, limit=8)
    return [PropertyOut.model_validate(p) for p in props]


async def _fetch_latest_group(db: AsyncSession) -> list[PropertyOut]:
    props = await property_repo.get_latest(db, limit=8)
    return [PropertyOut.model_validate(p) for p in props]


async def _fetch_menus_group(db: AsyncSession) -> list[MenuOut]:
    menus = await menu_repo.list_menus(db, active_only=True)
    return _serialize_public_menus(menus)


async def _fetch_banners_and_sections(
    db: AsyncSession,
) -> tuple[list[BannerOut], list[HomepageSectionOut]]:
    banners = await banner_repo.list_active_scheduled(db)
    sections = await homepage_repo.list_sections(db, enabled_only=True)
    return (
        [BannerOut.model_validate(b) for b in banners],
        [HomepageSectionOut.model_validate(s) for s in sections],
    )


async def _fetch_locations_and_categories(
    db: AsyncSession,
) -> tuple[list[LocationOut], list[CategoryOut]]:
    popular_locations = await location_repo.list_filtered(
        db, active_only=True, popular_only=True, limit=8
    )
    categories = await category_repo.list_ordered(db, active_only=True)
    return (
        [LocationOut.model_validate(loc) for loc in popular_locations],
        [CategoryOut.model_validate(c) for c in categories],
    )


async def _fetch_agents_and_settings(
    db: AsyncSession,
) -> tuple[list[AgentOut], SiteSettingsOut | None]:
    featured_agents = await agent_repo.list_agents(
        db, active_only=True, featured_only=True, limit=6
    )
    site_settings = await settings_repo.get_singleton(db)
    return (
        [AgentOut.model_validate(a) for a in featured_agents],
        SiteSettingsOut.model_validate(site_settings) if site_settings else None,
    )


async def _run_with_pooled_session(
    session_factory: async_sessionmaker[AsyncSession],
    fn: Callable[[AsyncSession], Awaitable[T]],
) -> T:
    async with session_factory() as session:
        return await fn(session)


async def get_public_homepage_payload(db: AsyncSession) -> PublicHomepageResponse:
    """Assemble all dynamic homepage content from database tables."""
    bind = db.bind
    if isinstance(bind, AsyncEngine) and bind.dialect.name != "sqlite":
        session_factory = async_sessionmaker(
            bind=bind,
            class_=AsyncSession,
            expire_on_commit=False,
            autoflush=False,
        )
        (
            featured_properties,
            latest_properties,
            menus,
            (banners, sections),
            (popular_locations, categories),
            (featured_agents, site_settings),
        ) = await asyncio.gather(
            _fetch_featured_group(db),
            _run_with_pooled_session(session_factory, _fetch_latest_group),
            _run_with_pooled_session(session_factory, _fetch_menus_group),
            _run_with_pooled_session(session_factory, _fetch_banners_and_sections),
            _run_with_pooled_session(session_factory, _fetch_locations_and_categories),
            _run_with_pooled_session(session_factory, _fetch_agents_and_settings),
        )
    else:
        featured_properties = await _fetch_featured_group(db)
        latest_properties = await _fetch_latest_group(db)
        menus = await _fetch_menus_group(db)
        banners, sections = await _fetch_banners_and_sections(db)
        popular_locations, categories = await _fetch_locations_and_categories(db)
        featured_agents, site_settings = await _fetch_agents_and_settings(db)

    return PublicHomepageResponse(
        banners=banners,
        sections=sections,
        featured_properties=featured_properties,
        latest_properties=latest_properties,
        popular_locations=popular_locations,
        categories=categories,
        featured_agents=featured_agents,
        menus=menus,
        site_settings=site_settings,
    )
