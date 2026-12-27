import logging
from typing import Any

import cloudinary
from cloudinary.exceptions import Error as CloudinaryError
import cloudinary.uploader
from fastapi import status
from starlette.concurrency import run_in_threadpool

from app.core.config import get_settings
from app.core.exceptions import AppException

logger = logging.getLogger(__name__)

_configured = False


def is_cloudinary_configured() -> bool:
    settings = get_settings()
    if settings.CLOUDINARY_URL.strip():
        return True
    return bool(
        settings.CLOUDINARY_CLOUD_NAME.strip()
        and settings.CLOUDINARY_API_KEY.strip()
        and settings.CLOUDINARY_API_SECRET.strip()
    )


def configure_cloudinary() -> None:
    global _configured
    if _configured:
        return

    settings = get_settings()
    if settings.CLOUDINARY_URL.strip():
        cloudinary.config(cloudinary_url=settings.CLOUDINARY_URL.strip(), secure=True)
        _configured = True
        return

    if (
        settings.CLOUDINARY_CLOUD_NAME.strip()
        and settings.CLOUDINARY_API_KEY.strip()
        and settings.CLOUDINARY_API_SECRET.strip()
    ):
        cloudinary.config(
            cloud_name=settings.CLOUDINARY_CLOUD_NAME.strip(),
            api_key=settings.CLOUDINARY_API_KEY.strip(),
            api_secret=settings.CLOUDINARY_API_SECRET.strip(),
            secure=True,
        )
        _configured = True
        return

    raise AppException(
        status.HTTP_500_INTERNAL_SERVER_ERROR,
        "Cloudinary is not configured.",
        code="cloudinary_not_configured",
    )


async def upload_bytes_to_cloudinary(contents: bytes, folder: str) -> dict[str, str]:
    configure_cloudinary()
    settings = get_settings()
    base_folder = settings.CLOUDINARY_UPLOAD_FOLDER.strip("/")
    clean_subfolder = folder.strip("/")
    target_folder = "/".join(part for part in (base_folder, clean_subfolder) if part)

    try:
        result: dict[str, Any] = await run_in_threadpool(
            cloudinary.uploader.upload,
            contents,
            folder=target_folder,
            resource_type="image",
        )
    except (CloudinaryError, OSError, Exception) as exc:  # noqa: BLE001
        logger.error("Cloudinary upload failed: %s", exc)
        raise AppException(
            status.HTTP_502_BAD_GATEWAY,
            f"Failed to upload image to Cloudinary: {exc}",
            code="cloudinary_upload_failed",
        ) from exc

    secure_url = result.get("secure_url") or result.get("url")
    public_id = result.get("public_id", "")
    if not secure_url:
        raise AppException(
            status.HTTP_502_BAD_GATEWAY,
            "Cloudinary did not return an image URL.",
            code="cloudinary_invalid_response",
        )
    return {"url": str(secure_url), "public_id": str(public_id)}


async def delete_from_cloudinary(public_id: str) -> None:
    if not public_id or not is_cloudinary_configured():
        return
    try:
        configure_cloudinary()
        await run_in_threadpool(
            cloudinary.uploader.destroy,
            public_id,
            resource_type="image",
        )
    except Exception as exc:  # noqa: BLE001
        logger.warning("Failed to clean up Cloudinary asset '%s': %s", public_id, exc)
