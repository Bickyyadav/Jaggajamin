from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_permission
from app.db.session import get_db
from app.models.user import User
from app.schemas.common import PaginatedResponse
from app.schemas.inquiry import InquiryAssignAgent, InquiryOut, InquiryStatusUpdate
from app.services import inquiry_service

router = APIRouter(prefix="/inquiries", tags=["Admin Inquiries"])


@router.get("", response_model=PaginatedResponse[InquiryOut])
async def list_inquiries(
    status_filter: str | None = Query(default=None, alias="status"),
    assigned_agent_id: UUID | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    _: User = Depends(require_permission("inquiries:read")),
    db: AsyncSession = Depends(get_db),
) -> PaginatedResponse[InquiryOut]:
    return await inquiry_service.list_inquiries_admin(
        db,
        status_filter=status_filter,
        assigned_agent_id=assigned_agent_id,
        page=page,
        page_size=page_size,
    )


@router.get("/{inquiry_id}", response_model=InquiryOut)
async def get_inquiry(
    inquiry_id: UUID,
    _: User = Depends(require_permission("inquiries:read")),
    db: AsyncSession = Depends(get_db),
) -> InquiryOut:
    return await inquiry_service.get_inquiry_admin(db, inquiry_id)


@router.patch("/{inquiry_id}/status", response_model=InquiryOut)
async def update_inquiry_status(
    inquiry_id: UUID,
    payload: InquiryStatusUpdate,
    _: User = Depends(require_permission("inquiries:manage")),
    db: AsyncSession = Depends(get_db),
) -> InquiryOut:
    return await inquiry_service.update_inquiry_status(db, inquiry_id, payload)


@router.patch("/{inquiry_id}/assign", response_model=InquiryOut)
async def assign_inquiry_agent(
    inquiry_id: UUID,
    payload: InquiryAssignAgent,
    _: User = Depends(require_permission("inquiries:manage")),
    db: AsyncSession = Depends(get_db),
) -> InquiryOut:
    return await inquiry_service.assign_inquiry_agent(db, inquiry_id, payload)
