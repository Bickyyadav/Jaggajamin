from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_permission
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import MessageResponse, PaginatedResponse
from app.schemas.property import (
    PropertyCreate,
    PropertyFeaturedUpdate,
    PropertyImageCreate,
    PropertyImageOut,
    PropertyImageReorderRequest,
    PropertyImageUpdate,
    PropertyOut,
    PropertyStatusUpdate,
    PropertyUpdate,
)
from app.services import property_service

router = APIRouter(prefix="/properties", tags=["Admin Properties"])


@router.get("", response_model=PaginatedResponse[PropertyOut])
async def list_properties(
    keyword: str | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    property_type: str | None = Query(default=None),
    listing_type: str | None = Query(default=None),
    is_featured: bool | None = Query(default=None),
    sort_by: str = Query(default="newest"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    _: User = Depends(require_permission("properties:read")),
    db: AsyncSession = Depends(get_db),
) -> PaginatedResponse[PropertyOut]:
    return await property_service.list_admin_properties(
        db,
        keyword=keyword,
        status_filter=status_filter,
        property_type=property_type,
        listing_type=listing_type,
        is_featured=is_featured,
        sort_by=sort_by,
        page=page,
        page_size=page_size,
    )


@router.post("", response_model=PropertyOut, status_code=status.HTTP_201_CREATED)
async def create_property(
    payload: PropertyCreate,
    current_user: User = Depends(require_permission("properties:create")),
    db: AsyncSession = Depends(get_db),
) -> PropertyOut:
    return await property_service.create_property(db, payload, actor_id=current_user.id)


@router.get("/{property_id}", response_model=PropertyOut)
async def get_property(
    property_id: UUID,
    _: User = Depends(require_permission("properties:read")),
    db: AsyncSession = Depends(get_db),
) -> PropertyOut:
    return await property_service.get_admin_property(db, property_id)


@router.put("/{property_id}", response_model=PropertyOut)
async def update_property(
    property_id: UUID,
    payload: PropertyUpdate,
    current_user: User = Depends(require_permission("properties:update")),
    db: AsyncSession = Depends(get_db),
) -> PropertyOut:
    return await property_service.update_property(
        db, property_id, payload, actor_id=current_user.id
    )


@router.delete("/{property_id}", response_model=MessageResponse)
async def delete_property(
    property_id: UUID,
    current_user: User = Depends(require_permission("properties:delete")),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    res = await property_service.delete_property(db, property_id, actor_id=current_user.id)
    return MessageResponse(**res)


@router.patch("/{property_id}/status", response_model=PropertyOut)
async def update_property_status(
    property_id: UUID,
    payload: PropertyStatusUpdate,
    current_user: User = Depends(require_permission("properties:publish")),
    db: AsyncSession = Depends(get_db),
) -> PropertyOut:
    return await property_service.update_property_status(
        db, property_id, payload, actor_id=current_user.id
    )


@router.patch("/{property_id}/featured", response_model=PropertyOut)
async def update_property_featured(
    property_id: UUID,
    payload: PropertyFeaturedUpdate,
    current_user: User = Depends(require_permission("properties:publish")),
    db: AsyncSession = Depends(get_db),
) -> PropertyOut:
    return await property_service.update_property_featured(
        db, property_id, payload, actor_id=current_user.id
    )


@router.post(
    "/{property_id}/images/upload",
    response_model=list[PropertyImageOut],
    status_code=status.HTTP_201_CREATED,
)
async def upload_property_images(
    property_id: UUID,
    files: list[UploadFile] = File(...),
    alt_text: str | None = Form(default=None),
    _: User = Depends(require_permission("properties:update")),
    db: AsyncSession = Depends(get_db),
) -> list[PropertyImageOut]:
    return await property_service.upload_property_images(
        db, property_id, files, alt_text=alt_text
    )


@router.post(
    "/{property_id}/images",
    response_model=PropertyImageOut,
    status_code=status.HTTP_201_CREATED,
)
async def add_property_image(
    property_id: UUID,
    payload: PropertyImageCreate,
    _: User = Depends(require_permission("properties:update")),
    db: AsyncSession = Depends(get_db),
) -> PropertyImageOut:
    return await property_service.add_property_image_url(db, property_id, payload)


@router.patch("/{property_id}/images/reorder", response_model=list[PropertyImageOut])
async def reorder_property_images(
    property_id: UUID,
    payload: PropertyImageReorderRequest,
    _: User = Depends(require_permission("properties:update")),
    db: AsyncSession = Depends(get_db),
) -> list[PropertyImageOut]:
    return await property_service.reorder_property_images(db, property_id, payload)


@router.patch("/{property_id}/images/{image_id}", response_model=PropertyImageOut)
async def update_property_image(
    property_id: UUID,
    image_id: UUID,
    payload: PropertyImageUpdate,
    _: User = Depends(require_permission("properties:update")),
    db: AsyncSession = Depends(get_db),
) -> PropertyImageOut:
    return await property_service.update_property_image(db, property_id, image_id, payload)


@router.delete("/{property_id}/images/{image_id}", response_model=MessageResponse)
async def delete_property_image(
    property_id: UUID,
    image_id: UUID,
    _: User = Depends(require_permission("properties:update")),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    res = await property_service.delete_property_image(db, property_id, image_id)
    return MessageResponse(**res)
