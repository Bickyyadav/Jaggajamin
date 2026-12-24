from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_permission
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import MessageResponse
from app.schemas.homepage import (
    HomepageSectionCreate,
    HomepageSectionOut,
    HomepageSectionReorderRequest,
    HomepageSectionUpdate,
)
from app.services import homepage_service

router = APIRouter(prefix="/homepage", tags=["Admin Homepage"])


@router.get("/sections", response_model=list[HomepageSectionOut])
async def list_sections(
    _: User = Depends(require_permission("homepage:manage")),
    db: AsyncSession = Depends(get_db),
) -> list[HomepageSectionOut]:
    return await homepage_service.list_homepage_sections(db, enabled_only=False)


@router.post(
    "/sections",
    response_model=HomepageSectionOut,
    status_code=status.HTTP_201_CREATED,
)
async def create_section(
    payload: HomepageSectionCreate,
    _: User = Depends(require_permission("homepage:manage")),
    db: AsyncSession = Depends(get_db),
) -> HomepageSectionOut:
    return await homepage_service.create_homepage_section(db, payload)


@router.patch("/sections/reorder", response_model=list[HomepageSectionOut])
async def reorder_sections(
    payload: HomepageSectionReorderRequest,
    _: User = Depends(require_permission("homepage:manage")),
    db: AsyncSession = Depends(get_db),
) -> list[HomepageSectionOut]:
    return await homepage_service.reorder_homepage_sections(db, payload)


@router.put("/sections/{section_id}", response_model=HomepageSectionOut)
async def update_section(
    section_id: UUID,
    payload: HomepageSectionUpdate,
    _: User = Depends(require_permission("homepage:manage")),
    db: AsyncSession = Depends(get_db),
) -> HomepageSectionOut:
    return await homepage_service.update_homepage_section(db, section_id, payload)


@router.delete("/sections/{section_id}", response_model=MessageResponse)
async def delete_section(
    section_id: UUID,
    _: User = Depends(require_permission("homepage:manage")),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    res = await homepage_service.delete_homepage_section(db, section_id)
    return MessageResponse(**res)
