from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_permission
from app.db.session import get_db
from app.models.user import User
from app.schemas.settings import SiteSettingsOut, SiteSettingsUpdate
from app.services import settings_service

router = APIRouter(prefix="/settings", tags=["Admin Settings"])


@router.get("", response_model=SiteSettingsOut)
async def get_settings(
    _: User = Depends(require_permission("settings:manage")),
    db: AsyncSession = Depends(get_db),
) -> SiteSettingsOut:
    return await settings_service.get_site_settings(db)


@router.put("", response_model=SiteSettingsOut)
async def update_settings(
    payload: SiteSettingsUpdate,
    _: User = Depends(require_permission("settings:manage")),
    db: AsyncSession = Depends(get_db),
) -> SiteSettingsOut:
    return await settings_service.update_site_settings(db, payload)
