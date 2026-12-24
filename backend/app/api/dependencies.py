from collections.abc import Callable
from uuid import UUID

from fastapi import Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.constants import ADMIN_PANEL_ROLES, UserRole
from app.core.exceptions import ForbiddenException, UnauthorizedException
from app.core.security import decode_token, extract_access_token
from app.db.session import get_db
from app.models.user import User
from app.repositories.user_repository import UserRepository

user_repo = UserRepository()


async def _resolve_user_from_token(
    request: Request,
    db: AsyncSession,
    *,
    optional: bool = False,
) -> User | None:
    token = extract_access_token(request)
    if not token:
        if optional:
            return None
        raise UnauthorizedException("Not authenticated")

    try:
        payload = decode_token(token, expected_type="access")
        uid = UUID(str(payload["sub"]))
    except Exception as exc:
        if optional:
            return None
        if isinstance(exc, UnauthorizedException):
            raise
        raise UnauthorizedException("Invalid authentication token") from exc

    user = await user_repo.get_with_roles(db, uid)
    if user is None:
        if optional:
            return None
        raise UnauthorizedException("User account no longer exists")
    if not user.is_active:
        if optional:
            return None
        raise ForbiddenException("User account is inactive")
    return user


async def get_current_user(
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> User:
    user = await _resolve_user_from_token(request, db, optional=False)
    assert user is not None
    return user


async def get_optional_current_user(
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> User | None:
    return await _resolve_user_from_token(request, db, optional=True)


async def require_admin_panel(
    current_user: User = Depends(get_current_user),
) -> User:
    if not (set(current_user.role_names) & ADMIN_PANEL_ROLES):
        raise ForbiddenException("Admin privileges required")
    return current_user


def require_permission(permission_code: str) -> Callable[..., User]:
    """Dependency factory ensuring only the single admin role can access admin endpoints."""

    async def _checker(current_user: User = Depends(require_admin_panel)) -> User:
        if UserRole.ADMIN.value in current_user.role_names:
            return current_user
        if permission_code not in current_user.permission_codes:
            raise ForbiddenException(f"Missing required permission: {permission_code}")
        return current_user

    return _checker
