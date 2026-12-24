from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas.menu import MenuOut
from app.services import menu_service

router = APIRouter(prefix="/menus", tags=["Public Menus"])


@router.get("", response_model=list[MenuOut])
async def get_public_menus(
    location: str | None = Query(default=None),
    db: AsyncSession = Depends(get_db),
) -> list[MenuOut]:
    return await menu_service.list_menus(db, active_only=True, location=location)
