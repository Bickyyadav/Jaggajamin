import asyncio
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession
from sqlalchemy.orm import joinedload

from app.db.session import create_pooled_session_factory, run_with_pooled_session

from app.models.agent import Agent
from app.models.inquiry import Inquiry
from app.models.property import Property
from app.repositories.base import BaseRepository


class InquiryRepository(BaseRepository[Inquiry]):
    def __init__(self) -> None:
        super().__init__(Inquiry)

    def _base_query(self):
        return select(Inquiry).options(
            joinedload(Inquiry.property).load_only(Property.id, Property.title, Property.slug),
            joinedload(Inquiry.property).raiseload("*"),
            joinedload(Inquiry.assigned_agent).load_only(
                Agent.id,
                Agent.name,
                Agent.slug,
                Agent.phone,
                Agent.email,
            ),
            joinedload(Inquiry.assigned_agent).raiseload("*"),
        )

    async def get_by_id_full(self, db: AsyncSession, inquiry_id: UUID) -> Inquiry | None:
        stmt = self._base_query().where(Inquiry.id == inquiry_id)
        return (await db.execute(stmt)).unique().scalar_one_or_none()

    async def list_recent(self, db: AsyncSession, *, limit: int = 5) -> list[Inquiry]:
        stmt = self._base_query().order_by(Inquiry.created_at.desc()).limit(limit)
        return list((await db.execute(stmt)).scalars().unique().all())

    async def list_paginated(
        self,
        db: AsyncSession,
        *,
        status_filter: str | None = None,
        user_id: UUID | None = None,
        assigned_agent_id: UUID | None = None,
        offset: int = 0,
        limit: int = 20,
    ) -> tuple[list[Inquiry], int]:
        stmt = self._base_query()
        count_stmt = select(func.count(Inquiry.id)).select_from(Inquiry)

        conditions = []
        if status_filter:
            conditions.append(Inquiry.status == status_filter)
        if user_id is not None:
            conditions.append(Inquiry.user_id == user_id)
        if assigned_agent_id is not None:
            conditions.append(Inquiry.assigned_agent_id == assigned_agent_id)

        if conditions:
            stmt = stmt.where(*conditions)
            count_stmt = count_stmt.where(*conditions)

        stmt = stmt.order_by(Inquiry.created_at.desc()).offset(offset).limit(limit)
        bind = db.bind
        if isinstance(bind, AsyncEngine) and bind.dialect.name != "sqlite":
            session_factory = create_pooled_session_factory(bind)

            async def _fetch_items() -> list[Inquiry]:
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
