from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class MediaOut(BaseModel):
    id: UUID
    file_name: str
    url: str
    public_id: str | None = None
    mime_type: str
    file_size: int
    folder: str
    alt_text: str | None = None
    uploaded_by: UUID | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
