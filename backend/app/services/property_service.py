from datetime import datetime, timezone
from decimal import Decimal
from uuid import UUID

from fastapi import UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.constants import PropertyStatus
from app.core.exceptions import BadRequestException, ConflictException, NotFoundException
from app.models.audit_log import AuditLog
from app.models.property import Property
from app.models.property_image import PropertyImage
from app.repositories.property_repository import PropertyRepository
from app.schemas.common import PaginatedResponse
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
from app.utils.file_upload import delete_stored_image, save_uploaded_image
from app.utils.pagination import get_pagination_offset
from app.utils.slug import generate_unique_slug, slugify

property_repo = PropertyRepository()


def _normalize_property_images(images: list[PropertyImage]) -> None:
    """Ensure at most one primary image exists; promote first image if none is primary."""
    if not images:
        return
    primaries = [img for img in images if img.is_primary]
    if not primaries:
        images[0].is_primary = True
    elif len(primaries) > 1:
        for img in primaries[1:]:
            img.is_primary = False


async def list_public_properties(
    db: AsyncSession,
    *,
    keyword: str | None = None,
    property_type: str | None = None,
    listing_type: str | None = None,
    province: str | None = None,
    district: str | None = None,
    municipality: str | None = None,
    category_slug: str | None = None,
    location_slug: str | None = None,
    agent_id: UUID | None = None,
    min_price: Decimal | None = None,
    max_price: Decimal | None = None,
    bedrooms: int | None = None,
    bathrooms: int | None = None,
    min_area: Decimal | None = None,
    max_area: Decimal | None = None,
    is_featured: bool | None = None,
    sort_by: str = "newest",
    page: int = 1,
    page_size: int = 12,
) -> PaginatedResponse[PropertyOut]:
    safe_page, safe_size, offset = get_pagination_offset(page, page_size)
    items, total = await property_repo.search_and_filter(
        db,
        published_only=True,
        keyword=keyword,
        property_type=property_type,
        listing_type=listing_type,
        province=province,
        district=district,
        municipality=municipality,
        category_slug=category_slug,
        location_slug=location_slug,
        agent_id=agent_id,
        min_price=min_price,
        max_price=max_price,
        bedrooms=bedrooms,
        bathrooms=bathrooms,
        min_area=min_area,
        max_area=max_area,
        is_featured=is_featured,
        sort_by=sort_by,
        offset=offset,
        limit=safe_size,
    )
    return PaginatedResponse.create(
        items=[PropertyOut.model_validate(item) for item in items],
        total=total,
        page=safe_page,
        page_size=safe_size,
    )


async def get_public_property_by_slug(db: AsyncSession, slug: str) -> PropertyOut:
    prop = await property_repo.get_by_slug(db, slug, published_only=True)
    if prop is None:
        raise NotFoundException("Property not found")
    return PropertyOut.model_validate(prop)


async def get_featured_properties(db: AsyncSession, limit: int = 8) -> list[PropertyOut]:
    items = await property_repo.get_featured(db, limit=max(1, min(limit, 24)))
    return [PropertyOut.model_validate(item) for item in items]


async def get_latest_properties(db: AsyncSession, limit: int = 8) -> list[PropertyOut]:
    items = await property_repo.get_latest(db, limit=max(1, min(limit, 24)))
    return [PropertyOut.model_validate(item) for item in items]


async def list_admin_properties(
    db: AsyncSession,
    *,
    keyword: str | None = None,
    status_filter: str | None = None,
    property_type: str | None = None,
    listing_type: str | None = None,
    is_featured: bool | None = None,
    sort_by: str = "newest",
    page: int = 1,
    page_size: int = 20,
) -> PaginatedResponse[PropertyOut]:
    safe_page, safe_size, offset = get_pagination_offset(page, page_size)
    items, total = await property_repo.search_and_filter(
        db,
        published_only=False,
        keyword=keyword,
        status_filter=status_filter,
        property_type=property_type,
        listing_type=listing_type,
        is_featured=is_featured,
        sort_by=sort_by,
        offset=offset,
        limit=safe_size,
    )
    return PaginatedResponse.create(
        items=[PropertyOut.model_validate(item) for item in items],
        total=total,
        page=safe_page,
        page_size=safe_size,
    )


async def get_admin_property(db: AsyncSession, property_id: UUID) -> PropertyOut:
    prop = await property_repo.get_by_id_full(db, property_id)
    if prop is None:
        raise NotFoundException("Property not found")
    return PropertyOut.model_validate(prop)


async def create_property(
    db: AsyncSession,
    payload: PropertyCreate,
    *,
    actor_id: UUID,
) -> PropertyOut:
    if payload.slug:
        desired_slug = slugify(payload.slug)
        if await property_repo.slug_exists(db, desired_slug):
            raise ConflictException("A property with this slug already exists")
    else:
        desired_slug = await generate_unique_slug(payload.title, property_repo.slug_exists_fn(db) if hasattr(property_repo, "slug_exists_fn") else lambda s, eid=None: property_repo.slug_exists(db, s, eid))

    data = payload.model_dump(exclude={"images", "slug"})
    for enum_key in (
        "property_type",
        "listing_type",
        "status",
        "land_area_unit",
        "built_area_unit",
        "property_condition",
        "furnishing_status",
        "facing_direction",
        "ownership_type",
    ):
        val = data.get(enum_key)
        if val is not None:
            data[enum_key] = str(val.value if hasattr(val, "value") else val)

    published_at = (
        datetime.now(timezone.utc)
        if data["status"] == PropertyStatus.PUBLISHED.value
        else None
    )

    prop = Property(
        **data,
        slug=desired_slug,
        published_at=published_at,
        created_by=actor_id,
    )
    for idx, img_data in enumerate(payload.images):
        prop.images.append(
            PropertyImage(
                image_url=img_data.image_url,
                public_id=img_data.public_id,
                alt_text=img_data.alt_text,
                is_primary=img_data.is_primary,
                sort_order=img_data.sort_order if img_data.sort_order else idx,
            )
        )
    _normalize_property_images(prop.images)

    db.add(prop)
    await db.flush()
    db.add(
        AuditLog(
            user_id=actor_id,
            action="create_property",
            entity_type="property",
            entity_id=str(prop.id),
            details={"title": prop.title, "status": prop.status},
        )
    )
    await db.commit()
    loaded = await property_repo.get_by_id_full(db, prop.id)
    assert loaded is not None
    return PropertyOut.model_validate(loaded)


async def update_property(
    db: AsyncSession,
    property_id: UUID,
    payload: PropertyUpdate,
    *,
    actor_id: UUID,
) -> PropertyOut:
    prop = await property_repo.get_by_id_full(db, property_id)
    if prop is None:
        raise NotFoundException("Property not found")

    data = payload.model_dump(exclude_unset=True, exclude={"images"})

    if "slug" in data and data["slug"]:
        new_slug = slugify(data["slug"])
        if await property_repo.slug_exists(db, new_slug, exclude_id=prop.id):
            raise ConflictException("A property with this slug already exists")
        data["slug"] = new_slug

    for enum_key in (
        "property_type",
        "listing_type",
        "status",
        "land_area_unit",
        "built_area_unit",
        "property_condition",
        "furnishing_status",
        "facing_direction",
        "ownership_type",
    ):
        if enum_key in data and data[enum_key] is not None:
            val = data[enum_key]
            data[enum_key] = str(val.value if hasattr(val, "value") else val)

    for field, value in data.items():
        setattr(prop, field, value)

    if prop.status == PropertyStatus.PUBLISHED.value and prop.published_at is None:
        prop.published_at = datetime.now(timezone.utc)

    if payload.images is not None:
        prop.images.clear()
        await db.flush()
        for idx, img_data in enumerate(payload.images):
            prop.images.append(
                PropertyImage(
                    image_url=img_data.image_url,
                    public_id=img_data.public_id,
                    alt_text=img_data.alt_text,
                    is_primary=img_data.is_primary,
                    sort_order=img_data.sort_order if img_data.sort_order else idx,
                )
            )
        _normalize_property_images(prop.images)

    db.add(
        AuditLog(
            user_id=actor_id,
            action="update_property",
            entity_type="property",
            entity_id=str(prop.id),
            details={"updated_fields": list(payload.model_dump(exclude_unset=True).keys())},
        )
    )
    await db.commit()
    loaded = await property_repo.get_by_id_full(db, prop.id)
    assert loaded is not None
    return PropertyOut.model_validate(loaded)


async def update_property_status(
    db: AsyncSession,
    property_id: UUID,
    payload: PropertyStatusUpdate,
    *,
    actor_id: UUID,
) -> PropertyOut:
    prop = await property_repo.get_by_id_full(db, property_id)
    if prop is None:
        raise NotFoundException("Property not found")

    prop.status = payload.status.value
    if payload.status == PropertyStatus.PUBLISHED and prop.published_at is None:
        prop.published_at = datetime.now(timezone.utc)

    db.add(
        AuditLog(
            user_id=actor_id,
            action="change_property_status",
            entity_type="property",
            entity_id=str(prop.id),
            details={"status": prop.status},
        )
    )
    await db.commit()
    loaded = await property_repo.get_by_id_full(db, prop.id)
    assert loaded is not None
    return PropertyOut.model_validate(loaded)


async def update_property_featured(
    db: AsyncSession,
    property_id: UUID,
    payload: PropertyFeaturedUpdate,
    *,
    actor_id: UUID,
) -> PropertyOut:
    prop = await property_repo.get_by_id_full(db, property_id)
    if prop is None:
        raise NotFoundException("Property not found")

    prop.is_featured = payload.is_featured
    db.add(
        AuditLog(
            user_id=actor_id,
            action="toggle_property_featured",
            entity_type="property",
            entity_id=str(prop.id),
            details={"is_featured": prop.is_featured},
        )
    )
    await db.commit()
    loaded = await property_repo.get_by_id_full(db, prop.id)
    assert loaded is not None
    return PropertyOut.model_validate(loaded)


async def delete_property(
    db: AsyncSession,
    property_id: UUID,
    *,
    actor_id: UUID,
) -> dict[str, str]:
    prop = await property_repo.get_by_id_full(db, property_id)
    if prop is None:
        raise NotFoundException("Property not found")

    prop.deleted_at = datetime.now(timezone.utc)
    prop.status = PropertyStatus.ARCHIVED.value
    db.add(
        AuditLog(
            user_id=actor_id,
            action="delete_property",
            entity_type="property",
            entity_id=str(prop.id),
        )
    )
    await db.commit()
    return {"message": "Property deleted successfully"}


async def upload_property_images(
    db: AsyncSession,
    property_id: UUID,
    files: list[UploadFile],
    *,
    alt_text: str | None = None,
) -> list[PropertyImageOut]:
    prop = await property_repo.get_by_id_full(db, property_id)
    if prop is None:
        raise NotFoundException("Property not found")
    if not files:
        raise BadRequestException("At least one image file is required")

    start_order = len(prop.images)
    has_primary = any(img.is_primary for img in prop.images)

    created_images: list[PropertyImage] = []
    for idx, file in enumerate(files):
        uploaded = await save_uploaded_image(file, folder="properties")
        image = PropertyImage(
            property_id=prop.id,
            image_url=str(uploaded["url"]),
            public_id=str(uploaded["public_id"]),
            alt_text=alt_text or prop.title,
            is_primary=(not has_primary and idx == 0),
            sort_order=start_order + idx,
        )
        db.add(image)
        created_images.append(image)

    await db.commit()
    for img in created_images:
        await db.refresh(img)
    return [PropertyImageOut.model_validate(img) for img in created_images]


async def add_property_image_url(
    db: AsyncSession,
    property_id: UUID,
    payload: PropertyImageCreate,
) -> PropertyImageOut:
    prop = await property_repo.get_by_id_full(db, property_id)
    if prop is None:
        raise NotFoundException("Property not found")

    if payload.is_primary:
        for img in prop.images:
            img.is_primary = False

    image = PropertyImage(
        property_id=prop.id,
        image_url=payload.image_url,
        public_id=payload.public_id,
        alt_text=payload.alt_text,
        is_primary=payload.is_primary or len(prop.images) == 0,
        sort_order=payload.sort_order if payload.sort_order else len(prop.images),
    )
    db.add(image)
    await db.commit()
    await db.refresh(image)
    return PropertyImageOut.model_validate(image)


async def update_property_image(
    db: AsyncSession,
    property_id: UUID,
    image_id: UUID,
    payload: PropertyImageUpdate,
) -> PropertyImageOut:
    prop = await property_repo.get_by_id_full(db, property_id)
    if prop is None:
        raise NotFoundException("Property not found")

    target = next((img for img in prop.images if img.id == image_id), None)
    if target is None:
        raise NotFoundException("Property image not found")

    if payload.alt_text is not None:
        target.alt_text = payload.alt_text
    if payload.sort_order is not None:
        target.sort_order = payload.sort_order
    if payload.is_primary is True:
        for img in prop.images:
            img.is_primary = img.id == image_id
    elif payload.is_primary is False:
        target.is_primary = False

    await db.commit()
    await db.refresh(target)
    return PropertyImageOut.model_validate(target)


async def reorder_property_images(
    db: AsyncSession,
    property_id: UUID,
    payload: PropertyImageReorderRequest,
) -> list[PropertyImageOut]:
    prop = await property_repo.get_by_id_full(db, property_id)
    if prop is None:
        raise NotFoundException("Property not found")

    image_map = {img.id: img for img in prop.images}
    for order_idx, img_id in enumerate(payload.image_ids):
        if img_id in image_map:
            image_map[img_id].sort_order = order_idx

    await db.commit()
    refreshed = await property_repo.get_by_id_full(db, property_id)
    assert refreshed is not None
    ordered_images = sorted(refreshed.images, key=lambda img: img.sort_order)
    return [PropertyImageOut.model_validate(img) for img in ordered_images]


async def delete_property_image(
    db: AsyncSession,
    property_id: UUID,
    image_id: UUID,
) -> dict[str, str]:
    image = await property_repo.get_image_by_id(db, property_id, image_id)
    if image is None:
        raise NotFoundException("Property image not found")

    public_id = image.public_id
    was_primary = image.is_primary
    await db.delete(image)
    await db.flush()

    if was_primary:
        prop = await property_repo.get_by_id_full(db, property_id)
        if prop and prop.images:
            prop.images[0].is_primary = True

    await db.commit()
    await delete_stored_image(public_id)
    return {"message": "Property image deleted"}
