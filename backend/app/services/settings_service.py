import asyncio

from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession

from app.core.constants import InquiryStatus, PropertyStatus
from app.db.init_db import seed_default_site_settings
from app.db.session import create_pooled_session_factory, run_with_pooled_session
from app.models.agent import Agent
from app.models.inquiry import Inquiry
from app.models.property import Property
from app.models.user import User
from app.repositories.cms_repository import SiteSettingRepository
from app.repositories.inquiry_repository import InquiryRepository
from app.repositories.property_repository import PropertyRepository
from app.schemas.dashboard import DashboardStatsOut, PropertyStatItem
from app.schemas.inquiry import InquiryOut
from app.schemas.property import PropertyOut
from app.schemas.settings import SiteSettingsOut, SiteSettingsUpdate

settings_repo = SiteSettingRepository()
property_repo = PropertyRepository()
inquiry_repo = InquiryRepository()


async def get_site_settings(db: AsyncSession) -> SiteSettingsOut:
    row = await settings_repo.get_singleton(db)
    if row is None:
        row = await seed_default_site_settings(db)
        await db.commit()
        await db.refresh(row)
    return SiteSettingsOut.model_validate(row)


async def update_site_settings(
    db: AsyncSession,
    payload: SiteSettingsUpdate,
) -> SiteSettingsOut:
    row = await settings_repo.get_singleton(db)
    if row is None:
        row = await seed_default_site_settings(db)

    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(row, field, value)

    await db.commit()
    await db.refresh(row)
    return SiteSettingsOut.model_validate(row)


async def _fetch_dashboard_counts(
    db: AsyncSession,
) -> tuple[int, int, int, int, int, int, int, int]:
    active_prop_filter = Property.deleted_at.is_(None)
    prop_counts_row = (
        await db.execute(
            select(
                func.count(Property.id),
                func.count(case((Property.status == PropertyStatus.PUBLISHED.value, Property.id))),
                func.count(case((Property.status == PropertyStatus.DRAFT.value, Property.id))),
                func.count(case((Property.status == PropertyStatus.PENDING.value, Property.id))),
            ).where(active_prop_filter)
        )
    ).one()
    summary_row = (
        await db.execute(
            select(
                select(func.count(User.id)).scalar_subquery(),
                select(func.count(Agent.id)).scalar_subquery(),
                select(func.count(Inquiry.id)).scalar_subquery(),
                select(func.count(Inquiry.id))
                .where(Inquiry.status == InquiryStatus.NEW.value)
                .scalar_subquery(),
            )
        )
    ).one()
    return (
        int(prop_counts_row[0] or 0),
        int(prop_counts_row[1] or 0),
        int(prop_counts_row[2] or 0),
        int(prop_counts_row[3] or 0),
        int(summary_row[0] or 0),
        int(summary_row[1] or 0),
        int(summary_row[2] or 0),
        int(summary_row[3] or 0),
    )


async def _fetch_recent_properties(db: AsyncSession) -> list[PropertyOut]:
    recent_props = await property_repo.get_recent(db, limit=5)
    return [PropertyOut.model_validate(p) for p in recent_props]


async def _fetch_recent_inquiries(db: AsyncSession) -> list[InquiryOut]:
    recent_inqs = await inquiry_repo.list_recent(db, limit=5)
    return [InquiryOut.model_validate(i) for i in recent_inqs]


async def _fetch_property_breakdowns(
    db: AsyncSession,
) -> tuple[list[PropertyStatItem], list[PropertyStatItem]]:
    active_prop_filter = Property.deleted_at.is_(None)
    type_rows = (
        await db.execute(
            select(Property.property_type, func.count(Property.id))
            .where(active_prop_filter)
            .group_by(Property.property_type)
        )
    ).all()
    listing_rows = (
        await db.execute(
            select(Property.listing_type, func.count(Property.id))
            .where(active_prop_filter)
            .group_by(Property.listing_type)
        )
    ).all()
    return (
        [PropertyStatItem(label=row[0], count=int(row[1])) for row in type_rows],
        [PropertyStatItem(label=row[0], count=int(row[1])) for row in listing_rows],
    )


async def get_admin_dashboard_stats(db: AsyncSession) -> DashboardStatsOut:
    """Aggregate real-time dashboard counts and recent records from PostgreSQL."""
    bind = db.bind
    if isinstance(bind, AsyncEngine) and bind.dialect.name != "sqlite":
        session_factory = create_pooled_session_factory(bind)
        (
            recent_properties,
            counts,
            recent_inquiries,
            (property_stats_by_type, property_stats_by_listing_type),
        ) = await asyncio.gather(
            _fetch_recent_properties(db),
            run_with_pooled_session(session_factory, _fetch_dashboard_counts),
            run_with_pooled_session(session_factory, _fetch_recent_inquiries),
            run_with_pooled_session(session_factory, _fetch_property_breakdowns),
        )
    else:
        recent_properties = await _fetch_recent_properties(db)
        counts = await _fetch_dashboard_counts(db)
        recent_inquiries = await _fetch_recent_inquiries(db)
        property_stats_by_type, property_stats_by_listing_type = await _fetch_property_breakdowns(db)

    (
        total_properties,
        published_properties,
        draft_properties,
        pending_properties,
        total_users,
        total_agents,
        total_inquiries,
        new_inquiries,
    ) = counts

    return DashboardStatsOut(
        total_properties=total_properties,
        published_properties=published_properties,
        draft_properties=draft_properties,
        pending_properties=pending_properties,
        total_users=total_users,
        total_agents=total_agents,
        total_inquiries=total_inquiries,
        new_inquiries=new_inquiries,
        recent_properties=recent_properties,
        recent_inquiries=recent_inquiries,
        property_stats_by_type=property_stats_by_type,
        property_stats_by_listing_type=property_stats_by_listing_type,
    )
