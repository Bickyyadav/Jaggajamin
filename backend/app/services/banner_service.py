from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import BadRequestException, NotFoundException
from app.models.banner import Banner
from app.repositories.banner_repository import BannerRepository
from app.schemas.banner import BannerCreate, BannerOut, BannerUpdate

banner_repo = BannerRepository()


async def list_public_banners(db: AsyncSession) -> list[BannerOut]:
    banners = await banner_repo.list_active_scheduled(db)
    return [BannerOut.model_validate(b) for b in banners]


async def list_admin_banners(db: AsyncSession) -> list[BannerOut]:
    banners = await banner_repo.list_all_ordered(db)
    return [BannerOut.model_validate(b) for b in banners]


async def create_banner(db: AsyncSession, payload: BannerCreate) -> BannerOut:
    banner = Banner(**payload.model_dump())
    db.add(banner)
    await db.commit()
    await db.refresh(banner)
    return BannerOut.model_validate(banner)


async def update_banner(db: AsyncSession, banner_id: UUID, payload: BannerUpdate) -> BannerOut:
    banner = await banner_repo.get_by_id(db, banner_id)
    if banner is None:
        raise NotFoundException("Banner not found")

    data = payload.model_dump(exclude_unset=True)
    start_date = data.get("start_date", banner.start_date)
    end_date = data.get("end_date", banner.end_date)
    if start_date and end_date and end_date < start_date:
        raise BadRequestException("end_date must be after start_date")

    for field, value in data.items():
        setattr(banner, field, value)

    await db.commit()
    await db.refresh(banner)
    return BannerOut.model_validate(banner)


async def delete_banner(db: AsyncSession, banner_id: UUID) -> dict[str, str]:
    banner = await banner_repo.get_by_id(db, banner_id)
    if banner is None:
        raise NotFoundException("Banner not found")
    await db.delete(banner)
    await db.commit()
    return {"message": "Banner deleted successfully"}
