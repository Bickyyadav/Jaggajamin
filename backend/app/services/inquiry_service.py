from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.constants import InquiryStatus, PropertyStatus
from app.core.exceptions import BadRequestException, NotFoundException
from app.models.inquiry import Inquiry
from app.models.user import User
from app.repositories.cms_repository import AgentRepository
from app.repositories.inquiry_repository import InquiryRepository
from app.repositories.property_repository import PropertyRepository
from app.schemas.common import PaginatedResponse
from app.schemas.inquiry import (
    InquiryAssignAgent,
    InquiryCreatePublic,
    InquiryOut,
    InquiryStatusUpdate,
)
from app.utils.email import send_inquiry_notification
from app.utils.pagination import get_pagination_offset

inquiry_repo = InquiryRepository()
property_repo = PropertyRepository()
agent_repo = AgentRepository()


async def create_inquiry(
    db: AsyncSession,
    payload: InquiryCreatePublic,
    *,
    current_user: User | None = None,
) -> InquiryOut:
    """Create a public inquiry, linking property/agent and optionally the authenticated user."""
    assigned_agent_id = payload.assigned_agent_id
    property_title: str | None = None
    recipient_email: str | None = None

    if payload.property_id is not None:
        prop = await property_repo.get_by_id_full(db, payload.property_id)
        if prop is None or prop.status != PropertyStatus.PUBLISHED.value:
            raise BadRequestException("Referenced property is not available")
        property_title = prop.title
        if assigned_agent_id is None and prop.agent_id is not None:
            assigned_agent_id = prop.agent_id
        if prop.agent is not None:
            recipient_email = prop.agent.email

    if assigned_agent_id is not None:
        agent = await agent_repo.get_by_id(db, assigned_agent_id)
        if agent is None or not agent.is_active:
            raise BadRequestException("Selected agent is not available")
        recipient_email = agent.email

    inquiry = Inquiry(
        property_id=payload.property_id,
        user_id=current_user.id if current_user is not None else None,
        customer_name=payload.customer_name,
        email=str(payload.email).strip().lower(),
        phone=payload.phone,
        message=payload.message,
        inquiry_type=payload.inquiry_type.value,
        status=InquiryStatus.NEW.value,
        assigned_agent_id=assigned_agent_id,
    )
    db.add(inquiry)
    await db.commit()

    if recipient_email:
        await send_inquiry_notification(
            recipient_email=recipient_email,
            customer_name=inquiry.customer_name,
            property_title=property_title,
            message=inquiry.message,
        )

    loaded = await inquiry_repo.get_by_id_full(db, inquiry.id)
    assert loaded is not None
    return InquiryOut.model_validate(loaded)


async def list_user_inquiries(
    db: AsyncSession,
    user_id: UUID,
    *,
    page: int = 1,
    page_size: int = 20,
) -> PaginatedResponse[InquiryOut]:
    safe_page, safe_size, offset = get_pagination_offset(page, page_size)
    items, total = await inquiry_repo.list_paginated(
        db,
        user_id=user_id,
        offset=offset,
        limit=safe_size,
    )
    return PaginatedResponse.create(
        items=[InquiryOut.model_validate(item) for item in items],
        total=total,
        page=safe_page,
        page_size=safe_size,
    )


async def list_inquiries_admin(
    db: AsyncSession,
    *,
    status_filter: str | None = None,
    assigned_agent_id: UUID | None = None,
    page: int = 1,
    page_size: int = 20,
) -> PaginatedResponse[InquiryOut]:
    safe_page, safe_size, offset = get_pagination_offset(page, page_size)
    items, total = await inquiry_repo.list_paginated(
        db,
        status_filter=status_filter,
        assigned_agent_id=assigned_agent_id,
        offset=offset,
        limit=safe_size,
    )
    return PaginatedResponse.create(
        items=[InquiryOut.model_validate(item) for item in items],
        total=total,
        page=safe_page,
        page_size=safe_size,
    )


async def get_inquiry_admin(db: AsyncSession, inquiry_id: UUID) -> InquiryOut:
    inquiry = await inquiry_repo.get_by_id_full(db, inquiry_id)
    if inquiry is None:
        raise NotFoundException("Inquiry not found")
    return InquiryOut.model_validate(inquiry)


async def update_inquiry_status(
    db: AsyncSession,
    inquiry_id: UUID,
    payload: InquiryStatusUpdate,
) -> InquiryOut:
    inquiry = await inquiry_repo.get_by_id_full(db, inquiry_id)
    if inquiry is None:
        raise NotFoundException("Inquiry not found")

    inquiry.status = payload.status.value
    if payload.admin_notes is not None:
        inquiry.admin_notes = payload.admin_notes

    await db.commit()
    loaded = await inquiry_repo.get_by_id_full(db, inquiry_id)
    assert loaded is not None
    return InquiryOut.model_validate(loaded)


async def assign_inquiry_agent(
    db: AsyncSession,
    inquiry_id: UUID,
    payload: InquiryAssignAgent,
) -> InquiryOut:
    inquiry = await inquiry_repo.get_by_id_full(db, inquiry_id)
    if inquiry is None:
        raise NotFoundException("Inquiry not found")

    if payload.assigned_agent_id is not None:
        agent = await agent_repo.get_by_id(db, payload.assigned_agent_id)
        if agent is None:
            raise BadRequestException("Agent not found")

    inquiry.assigned_agent_id = payload.assigned_agent_id
    await db.commit()
    loaded = await inquiry_repo.get_by_id_full(db, inquiry_id)
    assert loaded is not None
    return InquiryOut.model_validate(loaded)
