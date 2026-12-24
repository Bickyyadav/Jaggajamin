from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_optional_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.inquiry import InquiryCreatePublic, InquiryOut
from app.services import inquiry_service

router = APIRouter(prefix="/inquiries", tags=["Public Inquiries"])


@router.post("", response_model=InquiryOut, status_code=status.HTTP_201_CREATED)
async def submit_inquiry(
    payload: InquiryCreatePublic,
    current_user: User | None = Depends(get_optional_current_user),
    db: AsyncSession = Depends(get_db),
) -> InquiryOut:
    return await inquiry_service.create_inquiry(db, payload, current_user=current_user)
