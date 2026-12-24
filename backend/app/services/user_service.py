from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.constants import UserRole
from app.core.exceptions import BadRequestException, ConflictException, NotFoundException
from app.core.security import hash_password
from app.models.audit_log import AuditLog
from app.models.role import Role
from app.models.user import User
from app.repositories.user_repository import RoleRepository, UserRepository
from app.schemas.common import PaginatedResponse
from app.schemas.role import (
    AssignRolePermissionsRequest,
    PermissionOut,
    RoleCreate,
    RoleOut,
    RoleUpdate,
)
from app.schemas.user import (
    AssignUserRolesRequest,
    UserCreateAdmin,
    UserOut,
    UserUpdateAdmin,
)
from app.services.auth_service import serialize_user
from app.utils.pagination import get_pagination_offset

user_repo = UserRepository()
role_repo = RoleRepository()


def _validate_single_admin_roles(
    requested_roles: list[str],
    *,
    target_user: User | None = None,
) -> list[str]:
    """Enforce that only the single seeded admin holds the admin role."""
    cleaned = [r.strip().lower() for r in requested_roles if r.strip()]
    unique_roles = set(cleaned)
    if not unique_roles:
        raise BadRequestException("At least one role is required")

    if target_user is not None and UserRole.ADMIN.value in target_user.role_names:
        if unique_roles != {UserRole.ADMIN.value}:
            raise BadRequestException("Cannot remove or alter the sole admin role")
        return [UserRole.ADMIN.value]

    if unique_roles != {UserRole.CUSTOMER.value}:
        raise BadRequestException(
            "Only one admin is allowed in the system; other users can only have the 'customer' role"
        )
    return [UserRole.CUSTOMER.value]


async def list_users_admin(
    db: AsyncSession,
    *,
    search: str | None = None,
    role_name: str | None = None,
    page: int = 1,
    page_size: int = 20,
) -> PaginatedResponse[UserOut]:
    safe_page, safe_size, offset = get_pagination_offset(page, page_size)
    users, total = await user_repo.list_paginated(
        db,
        search=search,
        role_name=role_name,
        offset=offset,
        limit=safe_size,
    )
    return PaginatedResponse.create(
        items=[serialize_user(u) for u in users],
        total=total,
        page=safe_page,
        page_size=safe_size,
    )


async def create_user_admin(
    db: AsyncSession,
    payload: UserCreateAdmin,
    *,
    actor_id: UUID,
) -> UserOut:
    existing = await user_repo.get_by_email(db, str(payload.email))
    if existing is not None:
        raise ConflictException("A user with this email already exists")

    validated_roles = _validate_single_admin_roles(payload.roles)
    roles = await role_repo.get_by_names(db, validated_roles)
    if len(roles) != len(set(validated_roles)):
        raise BadRequestException("One or more specified roles do not exist")

    user = User(
        full_name=payload.full_name,
        email=str(payload.email).strip().lower(),
        phone=payload.phone,
        hashed_password=hash_password(payload.password),
        is_active=payload.is_active,
        is_verified=payload.is_verified,
        roles=roles,
    )
    db.add(user)
    await db.flush()
    db.add(
        AuditLog(
            user_id=actor_id,
            action="create_user",
            entity_type="user",
            entity_id=str(user.id),
            details={"email": user.email, "roles": [r.name for r in roles]},
        )
    )
    await db.commit()
    loaded = await user_repo.get_with_roles(db, user.id)
    assert loaded is not None
    return serialize_user(loaded)


async def update_user_admin(
    db: AsyncSession,
    user_id: UUID,
    payload: UserUpdateAdmin,
    *,
    actor_id: UUID,
) -> UserOut:
    user = await user_repo.get_with_roles(db, user_id)
    if user is None:
        raise NotFoundException("User not found")

    data = payload.model_dump(exclude_unset=True)
    role_names = data.pop("roles", None)

    if UserRole.ADMIN.value in user.role_names and data.get("is_active") is False:
        raise BadRequestException("Cannot deactivate the sole admin account")

    if role_names is not None:
        validated_roles = _validate_single_admin_roles(role_names, target_user=user)
        roles = await role_repo.get_by_names(db, validated_roles)
        if len(roles) != len(set(validated_roles)):
            raise BadRequestException("One or more specified roles do not exist")
        user.roles = roles

    for field, value in data.items():
        setattr(user, field, value)

    db.add(
        AuditLog(
            user_id=actor_id,
            action="update_user",
            entity_type="user",
            entity_id=str(user.id),
            details={"updated_fields": list(payload.model_dump(exclude_unset=True).keys())},
        )
    )
    await db.commit()
    loaded = await user_repo.get_with_roles(db, user.id)
    assert loaded is not None
    return serialize_user(loaded)


async def assign_user_roles(
    db: AsyncSession,
    user_id: UUID,
    payload: AssignUserRolesRequest,
    *,
    actor_id: UUID,
) -> UserOut:
    user = await user_repo.get_with_roles(db, user_id)
    if user is None:
        raise NotFoundException("User not found")

    validated_roles = _validate_single_admin_roles(payload.roles, target_user=user)
    roles = await role_repo.get_by_names(db, validated_roles)
    if len(roles) != len(set(validated_roles)):
        raise BadRequestException("One or more specified roles do not exist")

    user.roles = roles
    db.add(
        AuditLog(
            user_id=actor_id,
            action="assign_roles",
            entity_type="user",
            entity_id=str(user.id),
            details={"roles": [r.name for r in roles]},
        )
    )
    await db.commit()
    loaded = await user_repo.get_with_roles(db, user.id)
    assert loaded is not None
    return serialize_user(loaded)


async def list_roles(db: AsyncSession) -> list[RoleOut]:
    roles = await role_repo.list_all_with_permissions(db)
    return [RoleOut.model_validate(r) for r in roles]


async def list_permissions(db: AsyncSession) -> list[PermissionOut]:
    perms = await role_repo.list_permissions(db)
    return [PermissionOut.model_validate(p) for p in perms]


async def create_role(db: AsyncSession, payload: RoleCreate) -> RoleOut:
    existing = await role_repo.get_by_name(db, payload.name)
    if existing is not None:
        raise ConflictException("Role already exists")

    perms = await role_repo.get_permissions_by_codes(db, payload.permission_codes)
    role = Role(
        name=payload.name,
        display_name=payload.display_name,
        description=payload.description,
        permissions=perms,
    )
    db.add(role)
    await db.commit()
    loaded = await role_repo.get_by_name(db, role.name)
    assert loaded is not None
    return RoleOut.model_validate(loaded)


async def update_role(db: AsyncSession, role_id: UUID, payload: RoleUpdate) -> RoleOut:
    role = await role_repo.get_by_id(db, role_id)
    if role is None:
        raise NotFoundException("Role not found")

    if payload.display_name is not None:
        role.display_name = payload.display_name
    if payload.description is not None:
        role.description = payload.description
    if payload.permission_codes is not None:
        role.permissions = await role_repo.get_permissions_by_codes(db, payload.permission_codes)

    await db.commit()
    loaded = await role_repo.get_by_name(db, role.name)
    assert loaded is not None
    return RoleOut.model_validate(loaded)


async def assign_role_permissions(
    db: AsyncSession,
    role_id: UUID,
    payload: AssignRolePermissionsRequest,
) -> RoleOut:
    role = await role_repo.get_by_id(db, role_id)
    if role is None:
        raise NotFoundException("Role not found")

    role.permissions = await role_repo.get_permissions_by_codes(db, payload.permission_codes)
    await db.commit()
    loaded = await role_repo.get_by_name(db, role.name)
    assert loaded is not None
    return RoleOut.model_validate(loaded)
