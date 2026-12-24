from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas.banner import BannerOut
from app.services import banner_service

router = APIRouter(prefix="/banners", tags=["Public Banners"])


@router.get("", response_model=list[BannerOut])
async def get_public_banners(db: AsyncSession = Depends(get_db)) -> list[BannerOut]:
    return await banner_service.list_public_banners(db)
