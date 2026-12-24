from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_permission
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import MessageResponse
from app.schemas.menu import MenuCreate, MenuOut, MenuUpdate
from app.services import menu_service

router = APIRouter(prefix="/menus", tags=["Admin Menus"])


@router.get("", response_model=list[MenuOut])
async def list_menus(
    _: User = Depends(require_permission("menus:manage")),
    db: AsyncSession = Depends(get_db),
) -> list[MenuOut]:
    return await menu_service.list_menus(db, active_only=False)


@router.post("", response_model=MenuOut, status_code=status.HTTP_201_CREATED)
async def create_menu(
    payload: MenuCreate,
    _: User = Depends(require_permission("menus:manage")),
    db: AsyncSession = Depends(get_db),
) -> MenuOut:
    return await menu_service.create_menu(db, payload)


@router.put("/{menu_id}", response_model=MenuOut)
async def update_menu(
    menu_id: UUID,
    payload: MenuUpdate,
    _: User = Depends(require_permission("menus:manage")),
    db: AsyncSession = Depends(get_db),
) -> MenuOut:
    return await menu_service.update_menu(db, menu_id, payload)


@router.delete("/{menu_id}", response_model=MessageResponse)
async def delete_menu(
    menu_id: UUID,
    _: User = Depends(require_permission("menus:manage")),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    res = await menu_service.delete_menu(db, menu_id)
    return MessageResponse(**res)
