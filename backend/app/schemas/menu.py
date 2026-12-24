from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.core.constants import MenuLocation


class MenuItemInput(BaseModel):
    id: UUID | None = None
    parent_id: UUID | None = None
    label: str = Field(min_length=1, max_length=120)
    url: str = Field(min_length=1, max_length=300)
    sort_order: int = 0
    is_visible: bool = True
    open_in_new_tab: bool = False


class MenuItemOut(BaseModel):
    id: UUID
    menu_id: UUID
    parent_id: UUID | None = None
    label: str
    url: str
    sort_order: int
    is_visible: bool
    open_in_new_tab: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class MenuCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    slug: str | None = Field(default=None, max_length=140)
    location: MenuLocation = MenuLocation.HEADER
    is_active: bool = True
    items: list[MenuItemInput] = Field(default_factory=list)


class MenuUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    slug: str | None = Field(default=None, max_length=140)
    location: MenuLocation | None = None
    is_active: bool | None = None
    items: list[MenuItemInput] | None = None


class MenuOut(BaseModel):
    id: UUID
    name: str
    slug: str
    location: str
    is_active: bool
    items: list[MenuItemOut] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
