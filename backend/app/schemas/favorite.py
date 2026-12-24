from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.schemas.property import PropertyOut


class FavoriteOut(BaseModel):
    id: UUID
    user_id: UUID
    property_id: UUID
    property: PropertyOut
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
