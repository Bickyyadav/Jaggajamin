from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictException, NotFoundException
from app.models.category import Category
from app.repositories.category_repository import CategoryRepository
from app.schemas.category import CategoryCreate, CategoryOut, CategoryUpdate
from app.utils.slug import generate_unique_slug, slugify

category_repo = CategoryRepository()


async def list_categories(db: AsyncSession, *, active_only: bool = True) -> list[CategoryOut]:
    categories = await category_repo.list_ordered(db, active_only=active_only)
    return [CategoryOut.model_validate(c) for c in categories]


async def get_category_by_slug(db: AsyncSession, slug: str) -> CategoryOut:
    cat = await category_repo.get_by_slug(db, slug)
    if cat is None or not cat.is_active:
        raise NotFoundException("Category not found")
    return CategoryOut.model_validate(cat)


async def create_category(db: AsyncSession, payload: CategoryCreate) -> CategoryOut:
    existing_name = await category_repo.get_by_name(db, payload.name)
    if existing_name is not None:
        raise ConflictException("A category with this name already exists")

    if payload.slug:
        slug = slugify(payload.slug)
        if await category_repo.slug_exists(db, slug):
            raise ConflictException("A category with this slug already exists")
    else:
        slug = await generate_unique_slug(
            payload.name,
            lambda s, eid=None: category_repo.slug_exists(db, s, eid),
        )

    category = Category(
        name=payload.name,
        slug=slug,
        description=payload.description,
        image=payload.image,
        is_active=payload.is_active,
        sort_order=payload.sort_order,
    )
    db.add(category)
    await db.commit()
    await db.refresh(category)
    return CategoryOut.model_validate(category)


async def update_category(
    db: AsyncSession,
    category_id: UUID,
    payload: CategoryUpdate,
) -> CategoryOut:
    category = await category_repo.get_by_id(db, category_id)
    if category is None:
        raise NotFoundException("Category not found")

    data = payload.model_dump(exclude_unset=True)
    if "slug" in data and data["slug"]:
        new_slug = slugify(data["slug"])
        if await category_repo.slug_exists(db, new_slug, exclude_id=category_id):
            raise ConflictException("Category slug already exists")
        data["slug"] = new_slug

    for field, value in data.items():
        setattr(category, field, value)

    await db.commit()
    await db.refresh(category)
    return CategoryOut.model_validate(category)


async def delete_category(db: AsyncSession, category_id: UUID) -> dict[str, str]:
    category = await category_repo.get_by_id(db, category_id)
    if category is None:
        raise NotFoundException("Category not found")
    await db.delete(category)
    await db.commit()
    return {"message": "Category deleted successfully"}
