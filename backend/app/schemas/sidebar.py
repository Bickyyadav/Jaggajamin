from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.core.constants import SidebarPosition, SidebarWidgetType


class SidebarItemBase(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str | None = None
    image: str | None = Field(default=None, max_length=500)
    link: str | None = Field(default=None, max_length=300)
    widget_type: SidebarWidgetType
    position: SidebarPosition = SidebarPosition.RIGHT
    sort_order: int = 0
    is_visible: bool = True


class SidebarItemCreate(SidebarItemBase):
    pass


class SidebarItemUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None
    image: str | None = Field(default=None, max_length=500)
    link: str | None = Field(default=None, max_length=300)
    widget_type: SidebarWidgetType | None = None
    position: SidebarPosition | None = None
    sort_order: int | None = None
    is_visible: bool | None = None


class SidebarItemOut(BaseModel):
    id: UUID
    title: str
    description: str | None = None
    image: str | None = None
    link: str | None = None
    widget_type: str
    position: str
    sort_order: int
    is_visible: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
