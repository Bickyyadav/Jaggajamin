from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.inquiry import Inquiry
from app.repositories.base import BaseRepository


class InquiryRepository(BaseRepository[Inquiry]):
    def __init__(self) -> None:
        super().__init__(Inquiry)

    def _base_query(self):
        return select(Inquiry).options(
            selectinload(Inquiry.property),
            selectinload(Inquiry.assigned_agent),
        )

    async def get_by_id_full(self, db: AsyncSession, inquiry_id: UUID) -> Inquiry | None:
        stmt = self._base_query().where(Inquiry.id == inquiry_id)
        return (await db.execute(stmt)).scalar_one_or_none()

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
        items = list((await db.execute(stmt)).scalars().all())
        total = int((await db.execute(count_stmt)).scalar_one())
        return items, total
