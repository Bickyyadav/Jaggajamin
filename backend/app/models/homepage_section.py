from sqlalchemy import Boolean, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, JSONVariant, TimestampMixin, UUIDPrimaryKeyMixin


class HomepageSection(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "homepage_sections"

    section_key: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    section_type: Mapped[str] = mapped_column(String(60), nullable=False, index=True)
    content_json: Mapped[dict] = mapped_column(JSONVariant, default=dict, nullable=False)
    is_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False, index=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False, index=True)
