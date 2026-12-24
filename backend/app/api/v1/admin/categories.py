from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_permission
from app.db.session import get_db
from app.models.user import User
from app.schemas.category import CategoryCreate, CategoryOut, CategoryUpdate
from app.schemas.common import MessageResponse
from app.services import category_service

router = APIRouter(prefix="/categories", tags=["Admin Categories"])


@router.get("", response_model=list[CategoryOut])
async def list_categories(
    _: User = Depends(require_permission("categories:manage")),
    db: AsyncSession = Depends(get_db),
) -> list[CategoryOut]:
    return await category_service.list_categories(db, active_only=False)


@router.post("", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
async def create_category(
    payload: CategoryCreate,
    _: User = Depends(require_permission("categories:manage")),
    db: AsyncSession = Depends(get_db),
) -> CategoryOut:
    return await category_service.create_category(db, payload)


@router.put("/{category_id}", response_model=CategoryOut)
async def update_category(
    category_id: UUID,
    payload: CategoryUpdate,
    _: User = Depends(require_permission("categories:manage")),
    db: AsyncSession = Depends(get_db),
) -> CategoryOut:
    return await category_service.update_category(db, category_id, payload)


@router.delete("/{category_id}", response_model=MessageResponse)
async def delete_category(
    category_id: UUID,
    _: User = Depends(require_permission("categories:manage")),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    res = await category_service.delete_category(db, category_id)
    return MessageResponse(**res)
