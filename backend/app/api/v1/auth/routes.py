from uuid import UUID

from fastapi import APIRouter, Depends, Query, Request, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import (
    AuthResponse,
    ChangePasswordRequest,
    LoginRequest,
    RegisterRequest,
)
from app.schemas.common import MessageResponse, PaginatedResponse
from app.schemas.favorite import FavoriteOut
from app.schemas.inquiry import InquiryOut
from app.schemas.user import UserOut, UserProfileUpdate
from app.services import auth_service, favorite_service, inquiry_service

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
async def register(
    payload: RegisterRequest,
    db: AsyncSession = Depends(get_db),
) -> UserOut:
    return await auth_service.register_customer(db, payload)


@router.post("/login", response_model=AuthResponse)
async def login(
    payload: LoginRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> AuthResponse:
    return await auth_service.login_user(db, payload, response, require_admin_role=False)


@router.post("/admin/login", response_model=AuthResponse)
async def admin_login(
    payload: LoginRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> AuthResponse:
    return await auth_service.login_user(db, payload, response, require_admin_role=True)


@router.post("/refresh", response_model=AuthResponse)
async def refresh_token(
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> AuthResponse:
    return await auth_service.refresh_user_session(db, request, response)


@router.post("/logout", response_model=MessageResponse)
def logout(response: Response) -> MessageResponse:
    return MessageResponse(**auth_service.logout_user(response))


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)) -> UserOut:
    return auth_service.serialize_user(current_user)


@router.put("/me", response_model=UserOut)
async def update_me(
    payload: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> UserOut:
    return await auth_service.update_own_profile(db, current_user, payload)


@router.post("/change-password", response_model=MessageResponse)
async def change_password(
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    res = await auth_service.change_user_password(db, current_user, payload)
    return MessageResponse(**res)


@router.get("/me/favorites", response_model=list[FavoriteOut])
async def get_my_favorites(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[FavoriteOut]:
    return await favorite_service.list_user_favorites(db, current_user.id)


@router.post(
    "/me/favorites/{property_id}",
    response_model=FavoriteOut,
    status_code=status.HTTP_201_CREATED,
)
async def add_my_favorite(
    property_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> FavoriteOut:
    return await favorite_service.add_favorite(db, current_user.id, property_id)


@router.delete("/me/favorites/{property_id}", response_model=MessageResponse)
async def remove_my_favorite(
    property_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    res = await favorite_service.remove_favorite(db, current_user.id, property_id)
    return MessageResponse(**res)


@router.get("/me/inquiries", response_model=PaginatedResponse[InquiryOut])
async def get_my_inquiries(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PaginatedResponse[InquiryOut]:
    return await inquiry_service.list_user_inquiries(
        db,
        current_user.id,
        page=page,
        page_size=page_size,
    )
