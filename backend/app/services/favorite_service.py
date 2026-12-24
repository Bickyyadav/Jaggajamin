from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.constants import PropertyStatus
from app.core.exceptions import NotFoundException
from app.models.favorite import Favorite
from app.repositories.cms_repository import FavoriteRepository
from app.repositories.property_repository import PropertyRepository
from app.schemas.favorite import FavoriteOut

favorite_repo = FavoriteRepository()
property_repo = PropertyRepository()


async def list_user_favorites(db: AsyncSession, user_id: UUID) -> list[FavoriteOut]:
    favorites = await favorite_repo.list_for_user(db, user_id)
    return [FavoriteOut.model_validate(fav) for fav in favorites]


async def add_favorite(
    db: AsyncSession,
    user_id: UUID,
    property_id: UUID,
) -> FavoriteOut:
    prop = await property_repo.get_by_id_full(db, property_id)
    if prop is None or prop.status != PropertyStatus.PUBLISHED.value:
        raise NotFoundException("Property not found")

    existing = await favorite_repo.get_by_user_and_property(db, user_id, property_id)
    if existing is None:
        fav = Favorite(user_id=user_id, property_id=property_id)
        db.add(fav)
        await db.commit()

    favorites = await favorite_repo.list_for_user(db, user_id)
    target = next((f for f in favorites if f.property_id == property_id), None)
    assert target is not None
    return FavoriteOut.model_validate(target)


async def remove_favorite(
    db: AsyncSession,
    user_id: UUID,
    property_id: UUID,
) -> dict[str, str]:
    existing = await favorite_repo.get_by_user_and_property(db, user_id, property_id)
    if existing is None:
        raise NotFoundException("Favorite entry not found")
    await db.delete(existing)
    await db.commit()
    return {"message": "Removed from favorites"}
