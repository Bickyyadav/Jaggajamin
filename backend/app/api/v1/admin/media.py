from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_permission
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import MessageResponse
from app.schemas.media import MediaOut
from app.services import media_service

router = APIRouter(prefix="/media", tags=["Admin Media"])


@router.get("", response_model=list[MediaOut])
async def list_media(
    folder: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
    _: User = Depends(require_permission("media:manage")),
    db: AsyncSession = Depends(get_db),
) -> list[MediaOut]:
    return await media_service.list_media(db, folder=folder, page=page, page_size=page_size)


@router.post("/upload", response_model=MediaOut, status_code=status.HTTP_201_CREATED)
async def upload_media(
    file: UploadFile = File(...),
    folder: str = Form(default="general"),
    alt_text: str | None = Form(default=None),
    current_user: User = Depends(require_permission("media:manage")),
    db: AsyncSession = Depends(get_db),
) -> MediaOut:
    return await media_service.upload_media(
        db,
        file,
        folder=folder,
        alt_text=alt_text,
        uploaded_by=current_user.id,
    )


@router.delete("/{media_id}", response_model=MessageResponse)
async def delete_media(
    media_id: UUID,
    _: User = Depends(require_permission("media:manage")),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    res = await media_service.delete_media(db, media_id)
    return MessageResponse(**res)
