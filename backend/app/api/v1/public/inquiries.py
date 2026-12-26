from fastapi import APIRouter, BackgroundTasks, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_current_user
from app.db.session import get_db
from app.integrations.whatsapp import notify_new_inquiry_whatsapp
from app.models.user import User
from app.schemas.inquiry import InquiryCreatePublic, InquiryOut
from app.services import inquiry_service

router = APIRouter(prefix="/inquiries", tags=["Public Inquiries"])


@router.post("", response_model=InquiryOut, status_code=status.HTTP_201_CREATED)
async def submit_inquiry(
    payload: InquiryCreatePublic,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> InquiryOut:
    inquiry = await inquiry_service.create_inquiry(db, payload, current_user=current_user)
    background_tasks.add_task(notify_new_inquiry_whatsapp, inquiry)
    return inquiry
