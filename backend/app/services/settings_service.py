from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.constants import InquiryStatus, PropertyStatus
from app.db.init_db import seed_default_site_settings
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


async def get_admin_dashboard_stats(db: AsyncSession) -> DashboardStatsOut:
    """Aggregate real-time dashboard counts and recent records from PostgreSQL."""
    active_prop_filter = Property.deleted_at.is_(None)

    total_properties = int(
        (await db.execute(select(func.count(Property.id)).where(active_prop_filter))).scalar_one()
    )
    published_properties = int(
        (
            await db.execute(
                select(func.count(Property.id)).where(
                    active_prop_filter, Property.status == PropertyStatus.PUBLISHED.value
                )
            )
        ).scalar_one()
    )
    draft_properties = int(
        (
            await db.execute(
                select(func.count(Property.id)).where(
                    active_prop_filter, Property.status == PropertyStatus.DRAFT.value
                )
            )
        ).scalar_one()
    )
    pending_properties = int(
        (
            await db.execute(
                select(func.count(Property.id)).where(
                    active_prop_filter, Property.status == PropertyStatus.PENDING.value
                )
            )
        ).scalar_one()
    )
    total_users = int((await db.execute(select(func.count(User.id)))).scalar_one())
    total_agents = int((await db.execute(select(func.count(Agent.id)))).scalar_one())
    total_inquiries = int((await db.execute(select(func.count(Inquiry.id)))).scalar_one())
    new_inquiries = int(
        (
            await db.execute(
                select(func.count(Inquiry.id)).where(Inquiry.status == InquiryStatus.NEW.value)
            )
        ).scalar_one()
    )

    recent_props, _ = await property_repo.search_and_filter(
        db, published_only=False, sort_by="newest", offset=0, limit=5
    )
    recent_inqs, _ = await inquiry_repo.list_paginated(db, offset=0, limit=5)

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

    return DashboardStatsOut(
        total_properties=total_properties,
        published_properties=published_properties,
        draft_properties=draft_properties,
        pending_properties=pending_properties,
        total_users=total_users,
        total_agents=total_agents,
        total_inquiries=total_inquiries,
        new_inquiries=new_inquiries,
        recent_properties=[PropertyOut.model_validate(p) for p in recent_props],
        recent_inquiries=[InquiryOut.model_validate(i) for i in recent_inqs],
        property_stats_by_type=[PropertyStatItem(label=row[0], count=int(row[1])) for row in type_rows],
        property_stats_by_listing_type=[
            PropertyStatItem(label=row[0], count=int(row[1])) for row in listing_rows
        ],
    )
