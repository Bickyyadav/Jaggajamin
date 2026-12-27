from uuid import UUID

from fastapi import UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundException
from app.models.media import Media
from app.repositories.cms_repository import MediaRepository
from app.schemas.media import MediaOut
from app.utils.file_upload import delete_stored_image, save_uploaded_image
from app.utils.pagination import get_pagination_offset

media_repo = MediaRepository()


async def list_media(
    db: AsyncSession,
    *,
    folder: str | None = None,
    page: int = 1,
    page_size: int = 50,
) -> list[MediaOut]:
    _, safe_size, offset = get_pagination_offset(page, page_size)
    items = await media_repo.list_media(db, folder=folder, offset=offset, limit=safe_size)
    return [MediaOut.model_validate(m) for m in items]


async def upload_media(
    db: AsyncSession,
    file: UploadFile,
    *,
    folder: str = "general",
    alt_text: str | None = None,
    uploaded_by: UUID | None = None,
) -> MediaOut:
    uploaded = await save_uploaded_image(file, folder=folder)
    media = Media(
        file_name=str(uploaded["file_name"])[:255],
        url=str(uploaded["url"])[:500],
        public_id=str(uploaded["public_id"])[:255],
        mime_type=str(uploaded["mime_type"])[:100],
        file_size=int(uploaded["file_size"]),
        folder=str(uploaded["folder"])[:100],
        alt_text=alt_text[:255] if alt_text else None,
        uploaded_by=uploaded_by,
    )
    db.add(media)
    await db.commit()
    await db.refresh(media)
    return MediaOut.model_validate(media)


async def delete_media(db: AsyncSession, media_id: UUID) -> dict[str, str]:
    media = await media_repo.get_by_id(db, media_id)
    if media is None:
        raise NotFoundException("Media item not found")

    public_id = media.public_id
    await db.delete(media)
    await db.commit()
    await delete_stored_image(public_id)
    return {"message": "Media deleted successfully"}
