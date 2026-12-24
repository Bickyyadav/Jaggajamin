from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas.category import CategoryOut
from app.services import category_service

router = APIRouter(prefix="/categories", tags=["Public Categories"])


@router.get("", response_model=list[CategoryOut])
async def list_public_categories(db: AsyncSession = Depends(get_db)) -> list[CategoryOut]:
    return await category_service.list_categories(db, active_only=True)


@router.get("/{slug}", response_model=CategoryOut)
async def get_public_category(slug: str, db: AsyncSession = Depends(get_db)) -> CategoryOut:
    return await category_service.get_category_by_slug(db, slug)
