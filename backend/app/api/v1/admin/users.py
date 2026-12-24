from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_permission
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import PaginatedResponse
from app.schemas.user import (
    AssignUserRolesRequest,
    UserCreateAdmin,
    UserOut,
    UserUpdateAdmin,
)
from app.services import user_service

router = APIRouter(prefix="/users", tags=["Admin Users"])


@router.get("", response_model=PaginatedResponse[UserOut])
async def list_users(
    search: str | None = Query(default=None),
    role: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    _: User = Depends(require_permission("users:read")),
    db: AsyncSession = Depends(get_db),
) -> PaginatedResponse[UserOut]:
    return await user_service.list_users_admin(
        db,
        search=search,
        role_name=role,
        page=page,
        page_size=page_size,
    )


@router.post("", response_model=UserOut, status_code=status.HTTP_201_CREATED)
async def create_user(
    payload: UserCreateAdmin,
    current_user: User = Depends(require_permission("users:manage")),
    db: AsyncSession = Depends(get_db),
) -> UserOut:
    return await user_service.create_user_admin(db, payload, actor_id=current_user.id)


@router.put("/{user_id}", response_model=UserOut)
async def update_user(
    user_id: UUID,
    payload: UserUpdateAdmin,
    current_user: User = Depends(require_permission("users:manage")),
    db: AsyncSession = Depends(get_db),
) -> UserOut:
    return await user_service.update_user_admin(db, user_id, payload, actor_id=current_user.id)


@router.patch("/{user_id}/roles", response_model=UserOut)
async def assign_roles(
    user_id: UUID,
    payload: AssignUserRolesRequest,
    current_user: User = Depends(require_permission("users:manage")),
    db: AsyncSession = Depends(get_db),
) -> UserOut:
    return await user_service.assign_user_roles(db, user_id, payload, actor_id=current_user.id)
