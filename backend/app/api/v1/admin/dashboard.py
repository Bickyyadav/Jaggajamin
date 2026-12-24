from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_permission
from app.db.session import get_db
from app.models.user import User
from app.schemas.dashboard import DashboardStatsOut
from app.services import settings_service

router = APIRouter(prefix="/dashboard", tags=["Admin Dashboard"])


@router.get("", response_model=DashboardStatsOut)
async def get_dashboard(
    _: User = Depends(require_permission("dashboard:view")),
    db: AsyncSession = Depends(get_db),
) -> DashboardStatsOut:
    return await settings_service.get_admin_dashboard_stats(db)
