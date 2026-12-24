from fastapi import Request, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.constants import ADMIN_PANEL_ROLES, UserRole
from app.core.exceptions import (
    BadRequestException,
    ConflictException,
    ForbiddenException,
    UnauthorizedException,
)
from app.core.security import (
    clear_auth_cookies,
    create_access_token,
    create_refresh_token,
    decode_token,
    extract_refresh_token,
    hash_password,
    set_auth_cookies,
    verify_password,
)
from app.models.role import Role
from app.models.user import User
from app.repositories.user_repository import RoleRepository, UserRepository
from app.schemas.auth import (
    AuthResponse,
    ChangePasswordRequest,
    LoginRequest,
    RegisterRequest,
)
from app.schemas.user import UserOut, UserProfileUpdate

user_repo = UserRepository()
role_repo = RoleRepository()


def serialize_user(user: User) -> UserOut:
    """Convert ORM User into safe public UserOut without sensitive credentials."""
    return UserOut(
        id=user.id,
        full_name=user.full_name,
        email=user.email,
        phone=user.phone,
        profile_image=user.profile_image,
        is_active=user.is_active,
        is_verified=user.is_verified,
        roles=sorted(user.role_names),
        permissions=sorted(user.permission_codes),
        created_at=user.created_at,
        updated_at=user.updated_at,
    )


async def register_customer(db: AsyncSession, payload: RegisterRequest) -> UserOut:
    """Register a new customer account (never grants admin privileges)."""
    existing = await user_repo.get_by_email(db, payload.email)
    if existing is not None:
        raise ConflictException("An account with this email already exists")

    customer_role = await role_repo.get_by_name(db, UserRole.CUSTOMER.value)
    if customer_role is None:
        customer_role = Role(
            name=UserRole.CUSTOMER.value,
            display_name="Customer",
            description="Registered buyer or renter",
        )
        db.add(customer_role)
        await db.flush()

    user = User(
        full_name=payload.full_name,
        email=str(payload.email).strip().lower(),
        phone=payload.phone.strip() if payload.phone else None,
        hashed_password=hash_password(payload.password),
        is_active=True,
        is_verified=False,
        roles=[customer_role],
    )
    db.add(user)
    await db.commit()
    loaded = await user_repo.get_with_roles(db, user.id)
    assert loaded is not None
    return serialize_user(loaded)


async def authenticate_credentials(
    db: AsyncSession,
    email: str,
    password: str,
    *,
    require_admin_role: bool = False,
) -> User:
    user = await user_repo.get_by_email(db, email)
    if user is None or not verify_password(password, user.hashed_password):
        raise UnauthorizedException("Invalid email or password")

    if not user.is_active:
        raise ForbiddenException("Your account has been deactivated")

    if require_admin_role and not (set(user.role_names) & ADMIN_PANEL_ROLES):
        raise ForbiddenException("Admin panel access is required")

    return user


async def login_user(
    db: AsyncSession,
    payload: LoginRequest,
    response: Response,
    *,
    require_admin_role: bool = False,
) -> AuthResponse:
    user = await authenticate_credentials(
        db,
        str(payload.email),
        payload.password,
        require_admin_role=require_admin_role,
    )
    access_token = create_access_token(str(user.id), user.email, user.role_names)
    refresh_token = create_refresh_token(str(user.id), user.email)
    set_auth_cookies(response, access_token, refresh_token)
    return AuthResponse(
        message="Login successful",
        user=serialize_user(user),
    )


async def refresh_user_session(
    db: AsyncSession,
    request: Request,
    response: Response,
) -> AuthResponse:
    token = extract_refresh_token(request)
    if not token:
        raise UnauthorizedException("Refresh token missing")

    payload = decode_token(token, expected_type="refresh")
    user_id = payload.get("sub")
    if not user_id:
        raise UnauthorizedException("Invalid refresh token")

    from uuid import UUID

    try:
        uid = UUID(user_id)
    except ValueError as exc:
        raise UnauthorizedException("Invalid refresh token subject") from exc

    user = await user_repo.get_with_roles(db, uid)
    if user is None:
        raise UnauthorizedException("User not found")
    if not user.is_active:
        raise ForbiddenException("User account is inactive")

    access_token = create_access_token(str(user.id), user.email, user.role_names)
    refresh_token = create_refresh_token(str(user.id), user.email)
    set_auth_cookies(response, access_token, refresh_token)
    return AuthResponse(
        message="Token refreshed",
        user=serialize_user(user),
    )


def logout_user(response: Response) -> dict[str, str]:
    clear_auth_cookies(response)
    return {"message": "Logged out successfully"}


async def change_user_password(
    db: AsyncSession,
    user: User,
    payload: ChangePasswordRequest,
) -> dict[str, str]:
    if not verify_password(payload.current_password, user.hashed_password):
        raise BadRequestException("Current password is incorrect")
    if payload.current_password == payload.new_password:
        raise BadRequestException("New password must be different from the current password")

    user.hashed_password = hash_password(payload.new_password)
    await db.commit()
    return {"message": "Password changed successfully"}


async def update_own_profile(
    db: AsyncSession,
    user: User,
    payload: UserProfileUpdate,
) -> UserOut:
    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(user, field, value)
    await db.commit()
    refreshed = await user_repo.get_with_roles(db, user.id)
    assert refreshed is not None
    return serialize_user(refreshed)
