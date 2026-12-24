import asyncio
import logging

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.config import get_settings
from app.core.constants import DEFAULT_ROLE_PERMISSIONS, PERMISSION_CATALOG, UserRole
from app.core.logging import setup_logging
from app.core.security import hash_password
from app.db.session import dispose_engine, get_session_factory
from app.models.permission import Permission
from app.models.role import Role
from app.models.site_setting import SiteSetting
from app.models.user import User

logger = logging.getLogger(__name__)

ROLE_DISPLAY_NAMES: dict[str, tuple[str, str]] = {
    UserRole.ADMIN.value: ("Admin", "Single system administrator with full access"),
    UserRole.CUSTOMER.value: ("Customer", "Registered buyer or renter"),
}


async def seed_roles_and_permissions(db: AsyncSession) -> dict[str, Role]:
    """Idempotently seed all permissions, roles, and default role-permission links."""
    existing_perms = {
        p.code: p for p in (await db.execute(select(Permission))).scalars().all()
    }
    for code, name, module, description in PERMISSION_CATALOG:
        if code not in existing_perms:
            perm = Permission(code=code, name=name, module=module, description=description)
            db.add(perm)
            existing_perms[code] = perm
    await db.flush()

    existing_roles = {
        r.name: r
        for r in (
            await db.execute(select(Role).options(selectinload(Role.permissions)))
        )
        .scalars()
        .all()
    }
    for role_name, perm_codes in DEFAULT_ROLE_PERMISSIONS.items():
        display_name, desc = ROLE_DISPLAY_NAMES.get(role_name, (role_name.title(), ""))
        role = existing_roles.get(role_name)
        target_perms = [existing_perms[c] for c in perm_codes if c in existing_perms]
        if role is None:
            role = Role(
                name=role_name,
                display_name=display_name,
                description=desc,
                permissions=target_perms,
            )
            db.add(role)
            existing_roles[role_name] = role
        elif role_name == UserRole.ADMIN.value or not role.permissions:
            role.permissions = target_perms
    await db.flush()
    return existing_roles


async def seed_default_site_settings(db: AsyncSession) -> SiteSetting:
    """Create initial site_settings row if none exists yet."""
    existing = (await db.execute(select(SiteSetting).limit(1))).scalar_one_or_none()
    if existing is not None:
        return existing

    settings_row = SiteSetting(
        website_name="JaggaJamin Nepal",
        tagline="Trusted Real Estate Portal in Nepal",
        contact_email="info@jaggajaminnepal.com",
        phone="+977-01-5550100",
        address="Kathmandu, Nepal",
        social_links={},
        footer_content={
            "about_text": "Discover verified homes, land, and commercial properties across Nepal.",
            "copyright": "© JaggaJamin Nepal. All rights reserved.",
        },
        seo_defaults={
            "meta_title": "JaggaJamin Nepal | Buy, Sell & Rent Properties in Nepal",
            "meta_description": "Explore verified houses, land, apartments, and commercial spaces across Nepal.",
        },
        search_config={
            "show_keyword": True,
            "show_property_type": True,
            "show_listing_type": True,
            "show_location": True,
            "show_price_range": True,
        },
    )
    db.add(settings_row)
    await db.flush()
    return settings_row


async def seed_admin(db: AsyncSession, roles: dict[str, Role]) -> User | None:
    """Safely create the single admin user from environment variables if none exists."""
    existing_admin = (
        await db.execute(
            select(User)
            .join(User.roles)
            .options(selectinload(User.roles))
            .where(Role.name == UserRole.ADMIN.value)
            .limit(1)
        )
    ).scalar_one_or_none()
    if existing_admin is not None:
        logger.info("Admin user '%s' already exists; single-admin limit enforced.", existing_admin.email)
        return existing_admin

    settings = get_settings()
    email = settings.admin_email
    password = settings.admin_password
    if not email or not password:
        logger.info("ADMIN_EMAIL or ADMIN_PASSWORD not set; skipping admin creation.")
        return None

    admin_role = roles[UserRole.ADMIN.value]
    existing_user = (
        await db.execute(
            select(User).options(selectinload(User.roles)).where(User.email == email)
        )
    ).scalar_one_or_none()
    if existing_user is not None:
        existing_user.roles = [admin_role]
        existing_user.is_active = True
        existing_user.is_verified = True
        await db.flush()
        logger.info("Promoted existing user '%s' as the single admin.", email)
        return existing_user

    admin_user = User(
        full_name=settings.admin_full_name,
        email=email,
        phone=settings.admin_phone,
        hashed_password=hash_password(password),
        is_active=True,
        is_verified=True,
        roles=[admin_role],
    )
    db.add(admin_user)
    await db.flush()
    logger.info("Created single admin user '%s'.", email)
    return admin_user


seed_super_admin = seed_admin


async def init_db() -> None:
    """Run idempotent database initialization (roles, permissions, settings, single admin)."""
    session_factory = get_session_factory()
    async with session_factory() as db:
        roles = await seed_roles_and_permissions(db)
        await seed_default_site_settings(db)
        await seed_admin(db, roles)
        await db.commit()


if __name__ == "__main__":
    setup_logging()
    asyncio.run(init_db())
    asyncio.run(dispose_engine())
