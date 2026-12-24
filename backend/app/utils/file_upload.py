import logging
from pathlib import Path
from uuid import uuid4

from fastapi import UploadFile, status

from app.core.config import get_settings
from app.core.exceptions import AppException, BadRequestException
from app.integrations.cloudinary import (
    delete_from_cloudinary,
    is_cloudinary_configured,
    upload_bytes_to_cloudinary,
)

logger = logging.getLogger(__name__)

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "image/svg+xml": ".svg",
    "image/x-icon": ".ico",
    "image/vnd.microsoft.icon": ".ico",
    "image/avif": ".avif",
}

ALLOWED_IMAGE_EXTENSIONS = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".avif": "image/avif",
}


async def save_uploaded_image(
    file: UploadFile,
    *,
    folder: str = "general",
) -> dict[str, str | int]:
    """Validate and store an image via Cloudinary (if configured) or local uploads/."""
    content_type = (file.content_type or "").lower()
    ext_from_name = Path(file.filename or "").suffix.lower()
    if content_type not in ALLOWED_IMAGE_TYPES:
        if content_type in {"", "application/octet-stream"} and ext_from_name in ALLOWED_IMAGE_EXTENSIONS:
            content_type = ALLOWED_IMAGE_EXTENSIONS[ext_from_name]
        else:
            raise BadRequestException(
                "Unsupported image format. Allowed: JPEG, PNG, WEBP, GIF, SVG, ICO, AVIF."
            )

    contents = await file.read()
    await file.close()

    if not contents:
        raise BadRequestException("Uploaded image file is empty.")

    settings = get_settings()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(contents) > max_bytes:
        raise AppException(
            status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            f"Image size exceeds {settings.MAX_UPLOAD_SIZE_MB} MB limit.",
            code="file_too_large",
        )

    clean_folder = folder.strip("/").replace("..", "") or "general"
    file_name = file.filename or f"upload{ALLOWED_IMAGE_TYPES[content_type]}"

    if is_cloudinary_configured():
        cloud_res = await upload_bytes_to_cloudinary(contents, clean_folder)
        return {
            "file_name": file_name,
            "url": cloud_res["url"],
            "public_id": cloud_res["public_id"],
            "mime_type": content_type,
            "file_size": len(contents),
            "folder": clean_folder,
        }

    # Local filesystem fallback under uploads/<folder>/
    ext = Path(file_name).suffix or ALLOWED_IMAGE_TYPES[content_type]
    stored_name = f"{uuid4().hex}{ext}"
    relative_path = Path(clean_folder) / stored_name
    target_dir = Path(settings.UPLOAD_DIR) / clean_folder
    target_dir.mkdir(parents=True, exist_ok=True)
    target_path = target_dir / stored_name
    target_path.write_bytes(contents)

    public_url = f"/uploads/{relative_path.as_posix()}"
    return {
        "file_name": file_name,
        "url": public_url,
        "public_id": f"local:{relative_path.as_posix()}",
        "mime_type": content_type,
        "file_size": len(contents),
        "folder": clean_folder,
    }


async def delete_stored_image(public_id: str | None) -> None:
    """Delete an uploaded image from local storage or Cloudinary."""
    if not public_id:
        return
    if public_id.startswith("local:"):
        settings = get_settings()
        rel = public_id.removeprefix("local:").lstrip("/")
        file_path = Path(settings.UPLOAD_DIR) / rel
        if file_path.exists() and file_path.is_file():
            file_path.unlink(missing_ok=True)
        return
    await delete_from_cloudinary(public_id)
