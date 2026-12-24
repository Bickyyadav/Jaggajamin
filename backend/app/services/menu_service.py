from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.constants import PageStatus
from app.core.exceptions import ConflictException, NotFoundException
from app.models.menu import Menu, MenuItem
from app.models.page import Page
from app.models.sidebar import SidebarItem
from app.repositories.cms_repository import MenuRepository, PageRepository, SidebarRepository
from app.schemas.menu import MenuCreate, MenuOut, MenuUpdate
from app.schemas.page import PageCreate, PageOut, PageUpdate
from app.schemas.sidebar import SidebarItemCreate, SidebarItemOut, SidebarItemUpdate
from app.utils.slug import generate_unique_slug, slugify

menu_repo = MenuRepository()
sidebar_repo = SidebarRepository()
page_repo = PageRepository()


# --- Menus ---
async def list_menus(
    db: AsyncSession,
    *,
    active_only: bool = False,
    location: str | None = None,
) -> list[MenuOut]:
    menus = await menu_repo.list_menus(db, active_only=active_only, location=location)
    results: list[MenuOut] = []
    for menu in menus:
        out = MenuOut.model_validate(menu)
        if active_only:
            out.items = [item for item in out.items if item.is_visible]
        results.append(out)
    return results


async def create_menu(db: AsyncSession, payload: MenuCreate) -> MenuOut:
    if payload.slug:
        slug = slugify(payload.slug)
        if await menu_repo.slug_exists(db, slug):
            raise ConflictException("A menu with this slug already exists")
    else:
        slug = await generate_unique_slug(
            payload.name,
            lambda s, eid=None: menu_repo.slug_exists(db, s, eid),
        )

    menu = Menu(
        name=payload.name,
        slug=slug,
        location=payload.location.value,
        is_active=payload.is_active,
    )
    for idx, item in enumerate(payload.items):
        menu.items.append(
            MenuItem(
                parent_id=item.parent_id,
                label=item.label,
                url=item.url,
                sort_order=item.sort_order if item.sort_order else idx,
                is_visible=item.is_visible,
                open_in_new_tab=item.open_in_new_tab,
            )
        )

    db.add(menu)
    await db.commit()
    loaded = await menu_repo.get_with_items(db, menu.id)
    assert loaded is not None
    return MenuOut.model_validate(loaded)


async def update_menu(db: AsyncSession, menu_id: UUID, payload: MenuUpdate) -> MenuOut:
    menu = await menu_repo.get_with_items(db, menu_id)
    if menu is None:
        raise NotFoundException("Menu not found")

    data = payload.model_dump(exclude_unset=True, exclude={"items"})
    if "slug" in data and data["slug"]:
        new_slug = slugify(data["slug"])
        if await menu_repo.slug_exists(db, new_slug, exclude_id=menu_id):
            raise ConflictException("Menu slug already exists")
        data["slug"] = new_slug
    if "location" in data and data["location"] is not None:
        val = data["location"]
        data["location"] = str(val.value if hasattr(val, "value") else val)

    for field, value in data.items():
        setattr(menu, field, value)

    if payload.items is not None:
        menu.items.clear()
        await db.flush()
        for idx, item in enumerate(payload.items):
            menu.items.append(
                MenuItem(
                    parent_id=item.parent_id,
                    label=item.label,
                    url=item.url,
                    sort_order=item.sort_order if item.sort_order else idx,
                    is_visible=item.is_visible,
                    open_in_new_tab=item.open_in_new_tab,
                )
            )

    await db.commit()
    loaded = await menu_repo.get_with_items(db, menu_id)
    assert loaded is not None
    return MenuOut.model_validate(loaded)


async def delete_menu(db: AsyncSession, menu_id: UUID) -> dict[str, str]:
    menu = await menu_repo.get_with_items(db, menu_id)
    if menu is None:
        raise NotFoundException("Menu not found")
    await db.delete(menu)
    await db.commit()
    return {"message": "Menu deleted successfully"}


# --- Sidebar ---
async def list_sidebar_items(
    db: AsyncSession,
    *,
    visible_only: bool = False,
    position: str | None = None,
) -> list[SidebarItemOut]:
    items = await sidebar_repo.list_items(db, visible_only=visible_only, position=position)
    return [SidebarItemOut.model_validate(i) for i in items]


async def create_sidebar_item(db: AsyncSession, payload: SidebarItemCreate) -> SidebarItemOut:
    item = SidebarItem(
        title=payload.title,
        description=payload.description,
        image=payload.image,
        link=payload.link,
        widget_type=payload.widget_type.value,
        position=payload.position.value,
        sort_order=payload.sort_order,
        is_visible=payload.is_visible,
    )
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return SidebarItemOut.model_validate(item)


async def update_sidebar_item(
    db: AsyncSession,
    item_id: UUID,
    payload: SidebarItemUpdate,
) -> SidebarItemOut:
    item = await sidebar_repo.get_by_id(db, item_id)
    if item is None:
        raise NotFoundException("Sidebar item not found")

    data = payload.model_dump(exclude_unset=True)
    for key in ("widget_type", "position"):
        if key in data and data[key] is not None:
            val = data[key]
            data[key] = str(val.value if hasattr(val, "value") else val)

    for field, value in data.items():
        setattr(item, field, value)

    await db.commit()
    await db.refresh(item)
    return SidebarItemOut.model_validate(item)


async def delete_sidebar_item(db: AsyncSession, item_id: UUID) -> dict[str, str]:
    item = await sidebar_repo.get_by_id(db, item_id)
    if item is None:
        raise NotFoundException("Sidebar item not found")
    await db.delete(item)
    await db.commit()
    return {"message": "Sidebar item deleted successfully"}


# --- Pages ---
async def list_pages(db: AsyncSession) -> list[PageOut]:
    pages = await page_repo.list_pages(db)
    return [PageOut.model_validate(p) for p in pages]


async def get_public_page_by_slug(db: AsyncSession, slug: str) -> PageOut:
    page = await page_repo.get_by_slug(db, slug, published_only=True)
    if page is None:
        raise NotFoundException("Page not found")
    return PageOut.model_validate(page)


async def create_page(db: AsyncSession, payload: PageCreate) -> PageOut:
    if payload.slug:
        slug = slugify(payload.slug)
        if await page_repo.slug_exists(db, slug):
            raise ConflictException("A page with this slug already exists")
    else:
        slug = await generate_unique_slug(
            payload.title,
            lambda s, eid=None: page_repo.slug_exists(db, s, eid),
        )

    published_at = payload.published_at
    if payload.status == PageStatus.PUBLISHED and published_at is None:
        published_at = datetime.now(timezone.utc)

    page = Page(
        title=payload.title,
        slug=slug,
        content=payload.content,
        meta_title=payload.meta_title,
        meta_description=payload.meta_description,
        status=payload.status.value,
        published_at=published_at,
    )
    db.add(page)
    await db.commit()
    await db.refresh(page)
    return PageOut.model_validate(page)


async def update_page(db: AsyncSession, page_id: UUID, payload: PageUpdate) -> PageOut:
    page = await page_repo.get_by_id(db, page_id)
    if page is None:
        raise NotFoundException("Page not found")

    data = payload.model_dump(exclude_unset=True)
    if "slug" in data and data["slug"]:
        new_slug = slugify(data["slug"])
        if await page_repo.slug_exists(db, new_slug, exclude_id=page_id):
            raise ConflictException("Page slug already exists")
        data["slug"] = new_slug

    if "status" in data and data["status"] is not None:
        val = data["status"]
        data["status"] = str(val.value if hasattr(val, "value") else val)

    for field, value in data.items():
        setattr(page, field, value)

    if page.status == PageStatus.PUBLISHED.value and page.published_at is None:
        page.published_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(page)
    return PageOut.model_validate(page)


async def delete_page(db: AsyncSession, page_id: UUID) -> dict[str, str]:
    page = await page_repo.get_by_id(db, page_id)
    if page is None:
        raise NotFoundException("Page not found")
    await db.delete(page)
    await db.commit()
    return {"message": "Page deleted successfully"}
