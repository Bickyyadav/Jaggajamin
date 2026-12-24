from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas.page import PageOut
from app.services import menu_service

router = APIRouter(prefix="/pages", tags=["Public Pages"])


@router.get("/{slug}", response_model=PageOut)
async def get_public_page(slug: str, db: AsyncSession = Depends(get_db)) -> PageOut:
    return await menu_service.get_public_page_by_slug(db, slug)
