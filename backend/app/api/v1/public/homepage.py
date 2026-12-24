from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas.dashboard import PublicHomepageResponse
from app.schemas.settings import SiteSettingsOut
from app.schemas.sidebar import SidebarItemOut
from app.services import homepage_service, menu_service, settings_service

router = APIRouter(tags=["Public Homepage & Settings"])


@router.get("/homepage", response_model=PublicHomepageResponse)
async def get_homepage(db: AsyncSession = Depends(get_db)) -> PublicHomepageResponse:
    return await homepage_service.get_public_homepage_payload(db)


@router.get("/sidebar", response_model=list[SidebarItemOut])
async def get_public_sidebar(
    position: str | None = Query(default=None),
    db: AsyncSession = Depends(get_db),
) -> list[SidebarItemOut]:
    return await menu_service.list_sidebar_items(db, visible_only=True, position=position)


@router.get("/site-settings", response_model=SiteSettingsOut)
async def get_public_site_settings(db: AsyncSession = Depends(get_db)) -> SiteSettingsOut:
    return await settings_service.get_site_settings(db)
