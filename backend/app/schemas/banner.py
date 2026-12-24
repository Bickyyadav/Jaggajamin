from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator


class BannerBase(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    subtitle: str | None = Field(default=None, max_length=255)
    description: str | None = None
    desktop_image: str = Field(min_length=1, max_length=500)
    mobile_image: str | None = Field(default=None, max_length=500)
    button_text: str | None = Field(default=None, max_length=80)
    button_link: str | None = Field(default=None, max_length=300)
    is_active: bool = True
    sort_order: int = 0
    start_date: datetime | None = None
    end_date: datetime | None = None

    @model_validator(mode="after")
    def validate_schedule_window(self) -> "BannerBase":
        if self.start_date and self.end_date and self.end_date < self.start_date:
            raise ValueError("end_date must be after start_date")
        return self


class BannerCreate(BannerBase):
    pass


class BannerUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=200)
    subtitle: str | None = Field(default=None, max_length=255)
    description: str | None = None
    desktop_image: str | None = Field(default=None, min_length=1, max_length=500)
    mobile_image: str | None = Field(default=None, max_length=500)
    button_text: str | None = Field(default=None, max_length=80)
    button_link: str | None = Field(default=None, max_length=300)
    is_active: bool | None = None
    sort_order: int | None = None
    start_date: datetime | None = None
    end_date: datetime | None = None


class BannerOut(BaseModel):
    id: UUID
    title: str
    subtitle: str | None = None
    description: str | None = None
    desktop_image: str
    mobile_image: str | None = None
    button_text: str | None = None
    button_link: str | None = None
    is_active: bool
    sort_order: int
    start_date: datetime | None = None
    end_date: datetime | None = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
