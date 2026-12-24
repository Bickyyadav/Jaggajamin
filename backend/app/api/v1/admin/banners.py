from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_permission
from app.db.session import get_db
from app.models.user import User
from app.schemas.banner import BannerCreate, BannerOut, BannerUpdate
from app.schemas.common import MessageResponse
from app.services import banner_service

router = APIRouter(prefix="/banners", tags=["Admin Banners"])


@router.get("", response_model=list[BannerOut])
async def list_banners(
    _: User = Depends(require_permission("banners:manage")),
    db: AsyncSession = Depends(get_db),
) -> list[BannerOut]:
    return await banner_service.list_admin_banners(db)


@router.post("", response_model=BannerOut, status_code=status.HTTP_201_CREATED)
async def create_banner(
    payload: BannerCreate,
    _: User = Depends(require_permission("banners:manage")),
    db: AsyncSession = Depends(get_db),
) -> BannerOut:
    return await banner_service.create_banner(db, payload)


@router.put("/{banner_id}", response_model=BannerOut)
async def update_banner(
    banner_id: UUID,
    payload: BannerUpdate,
    _: User = Depends(require_permission("banners:manage")),
    db: AsyncSession = Depends(get_db),
) -> BannerOut:
    return await banner_service.update_banner(db, banner_id, payload)


@router.delete("/{banner_id}", response_model=MessageResponse)
async def delete_banner(
    banner_id: UUID,
    _: User = Depends(require_permission("banners:manage")),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    res = await banner_service.delete_banner(db, banner_id)
    return MessageResponse(**res)
