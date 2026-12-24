from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_permission
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import MessageResponse
from app.schemas.sidebar import SidebarItemCreate, SidebarItemOut, SidebarItemUpdate
from app.services import menu_service

router = APIRouter(prefix="/sidebar", tags=["Admin Sidebar"])


@router.get("", response_model=list[SidebarItemOut])
async def list_sidebar(
    _: User = Depends(require_permission("sidebar:manage")),
    db: AsyncSession = Depends(get_db),
) -> list[SidebarItemOut]:
    return await menu_service.list_sidebar_items(db, visible_only=False)


@router.post("", response_model=SidebarItemOut, status_code=status.HTTP_201_CREATED)
async def create_sidebar_item(
    payload: SidebarItemCreate,
    _: User = Depends(require_permission("sidebar:manage")),
    db: AsyncSession = Depends(get_db),
) -> SidebarItemOut:
    return await menu_service.create_sidebar_item(db, payload)


@router.put("/{item_id}", response_model=SidebarItemOut)
async def update_sidebar_item(
    item_id: UUID,
    payload: SidebarItemUpdate,
    _: User = Depends(require_permission("sidebar:manage")),
    db: AsyncSession = Depends(get_db),
) -> SidebarItemOut:
    return await menu_service.update_sidebar_item(db, item_id, payload)


@router.delete("/{item_id}", response_model=MessageResponse)
async def delete_sidebar_item(
    item_id: UUID,
    _: User = Depends(require_permission("sidebar:manage")),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    res = await menu_service.delete_sidebar_item(db, item_id)
    return MessageResponse(**res)
