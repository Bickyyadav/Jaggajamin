from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_permission
from app.db.session import get_db
from app.models.user import User
from app.schemas.role import (
    AssignRolePermissionsRequest,
    PermissionOut,
    RoleCreate,
    RoleOut,
    RoleUpdate,
)
from app.services import user_service

router = APIRouter(prefix="/roles", tags=["Admin Roles & Permissions"])


@router.get("", response_model=list[RoleOut])
async def list_roles(
    _: User = Depends(require_permission("roles:manage")),
    db: AsyncSession = Depends(get_db),
) -> list[RoleOut]:
    return await user_service.list_roles(db)


@router.get("/permissions", response_model=list[PermissionOut])
async def list_permissions(
    _: User = Depends(require_permission("roles:manage")),
    db: AsyncSession = Depends(get_db),
) -> list[PermissionOut]:
    return await user_service.list_permissions(db)


@router.post("", response_model=RoleOut, status_code=status.HTTP_201_CREATED)
async def create_role(
    payload: RoleCreate,
    _: User = Depends(require_permission("roles:manage")),
    db: AsyncSession = Depends(get_db),
) -> RoleOut:
    return await user_service.create_role(db, payload)


@router.put("/{role_id}", response_model=RoleOut)
async def update_role(
    role_id: UUID,
    payload: RoleUpdate,
    _: User = Depends(require_permission("roles:manage")),
    db: AsyncSession = Depends(get_db),
) -> RoleOut:
    return await user_service.update_role(db, role_id, payload)


@router.patch("/{role_id}/permissions", response_model=RoleOut)
async def assign_permissions(
    role_id: UUID,
    payload: AssignRolePermissionsRequest,
    _: User = Depends(require_permission("roles:manage")),
    db: AsyncSession = Depends(get_db),
) -> RoleOut:
    return await user_service.assign_role_permissions(db, role_id, payload)
