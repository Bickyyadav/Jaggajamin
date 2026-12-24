from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_permission
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import MessageResponse
from app.schemas.page import PageCreate, PageOut, PageUpdate
from app.services import menu_service

router = APIRouter(prefix="/pages", tags=["Admin Pages"])


@router.get("", response_model=list[PageOut])
async def list_pages(
    _: User = Depends(require_permission("pages:manage")),
    db: AsyncSession = Depends(get_db),
) -> list[PageOut]:
    return await menu_service.list_pages(db)


@router.post("", response_model=PageOut, status_code=status.HTTP_201_CREATED)
async def create_page(
    payload: PageCreate,
    _: User = Depends(require_permission("pages:manage")),
    db: AsyncSession = Depends(get_db),
) -> PageOut:
    return await menu_service.create_page(db, payload)


@router.put("/{page_id}", response_model=PageOut)
async def update_page(
    page_id: UUID,
    payload: PageUpdate,
    _: User = Depends(require_permission("pages:manage")),
    db: AsyncSession = Depends(get_db),
) -> PageOut:
    return await menu_service.update_page(db, page_id, payload)


@router.delete("/{page_id}", response_model=MessageResponse)
async def delete_page(
    page_id: UUID,
    _: User = Depends(require_permission("pages:manage")),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    res = await menu_service.delete_page(db, page_id)
    return MessageResponse(**res)
