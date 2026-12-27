import asyncio
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession
from sqlalchemy.orm import joinedload, selectinload

from app.db.session import create_pooled_session_factory, run_with_pooled_session
from app.models.permission import Permission
from app.models.role import Role
from app.models.user import User
from app.repositories.base import BaseRepository


class UserRepository(BaseRepository[User]):
    def __init__(self) -> None:
        super().__init__(User)

    async def get_by_email(self, db: AsyncSession, email: str) -> User | None:
        stmt = (
            select(User)
            .options(joinedload(User.roles).joinedload(Role.permissions))
            .where(User.email == email.strip().lower())
        )
        return (await db.execute(stmt)).unique().scalar_one_or_none()

    async def get_with_roles(self, db: AsyncSession, user_id: UUID) -> User | None:
        stmt = (
            select(User)
            .options(joinedload(User.roles).joinedload(Role.permissions))
            .where(User.id == user_id)
        )
        return (await db.execute(stmt)).unique().scalar_one_or_none()

    async def list_paginated(
        self,
        db: AsyncSession,
        *,
        search: str | None = None,
        role_name: str | None = None,
        offset: int = 0,
        limit: int = 20,
    ) -> tuple[list[User], int]:
        stmt = select(User).options(selectinload(User.roles).selectinload(Role.permissions))
        count_stmt = select(func.count(func.distinct(User.id))).select_from(User)

        if role_name:
            stmt = stmt.join(User.roles).where(Role.name == role_name)
            count_stmt = count_stmt.join(User.roles).where(Role.name == role_name)

        if search:
            pattern = f"%{search.strip()}%"
            cond = User.full_name.ilike(pattern) | User.email.ilike(pattern) | User.phone.ilike(pattern)
            stmt = stmt.where(cond)
            count_stmt = count_stmt.where(cond)

        stmt = stmt.order_by(User.created_at.desc()).offset(offset).limit(limit)
        bind = db.bind
        if isinstance(bind, AsyncEngine) and bind.dialect.name != "sqlite":
            session_factory = create_pooled_session_factory(bind)

            async def _fetch_items() -> list[User]:
                return list((await db.execute(stmt)).scalars().unique().all())

            async def _fetch_count(session: AsyncSession) -> int:
                return int((await session.execute(count_stmt)).scalar_one())

            items, total = await asyncio.gather(
                _fetch_items(),
                run_with_pooled_session(session_factory, _fetch_count),
            )
            return items, total

        items = list((await db.execute(stmt)).scalars().unique().all())
        total = int((await db.execute(count_stmt)).scalar_one())
        return items, total


class RoleRepository(BaseRepository[Role]):
    def __init__(self) -> None:
        super().__init__(Role)

    async def get_by_name(self, db: AsyncSession, name: str) -> Role | None:
        stmt = (
            select(Role)
            .options(selectinload(Role.permissions))
            .where(Role.name == name.strip().lower())
        )
        return (await db.execute(stmt)).scalar_one_or_none()

    async def get_by_names(self, db: AsyncSession, names: list[str]) -> list[Role]:
        cleaned = [n.strip().lower() for n in names if n.strip()]
        if not cleaned:
            return []
        stmt = select(Role).options(selectinload(Role.permissions)).where(Role.name.in_(cleaned))
        return list((await db.execute(stmt)).scalars().all())

    async def list_all_with_permissions(self, db: AsyncSession) -> list[Role]:
        stmt = select(Role).options(selectinload(Role.permissions)).order_by(Role.name.asc())
        return list((await db.execute(stmt)).scalars().all())

    async def list_permissions(self, db: AsyncSession) -> list[Permission]:
        stmt = select(Permission).order_by(Permission.module.asc(), Permission.code.asc())
        return list((await db.execute(stmt)).scalars().all())

    async def get_permissions_by_codes(
        self,
        db: AsyncSession,
        codes: list[str],
    ) -> list[Permission]:
        if not codes:
            return []
        stmt = select(Permission).where(Permission.code.in_(codes))
        return list((await db.execute(stmt)).scalars().all())
