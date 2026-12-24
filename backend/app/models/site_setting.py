from datetime import datetime

from sqlalchemy import DateTime, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, JSONVariant, UUIDPrimaryKeyMixin, utcnow


class SiteSetting(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "site_settings"

    website_name: Mapped[str] = mapped_column(String(150), default="JaggaJamin Nepal", nullable=False)
    tagline: Mapped[str | None] = mapped_column(String(255), nullable=True)
    logo: Mapped[str | None] = mapped_column(String(500), nullable=True)
    favicon: Mapped[str | None] = mapped_column(String(500), nullable=True)
    contact_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    phone: Mapped[str | None] = mapped_column(String(50), nullable=True)
    whatsapp: Mapped[str | None] = mapped_column(String(50), nullable=True)
    address: Mapped[str | None] = mapped_column(Text, nullable=True)
    social_links: Mapped[dict] = mapped_column(JSONVariant, default=dict, nullable=False)
    footer_content: Mapped[dict] = mapped_column(JSONVariant, default=dict, nullable=False)
    seo_defaults: Mapped[dict] = mapped_column(JSONVariant, default=dict, nullable=False)
    search_config: Mapped[dict] = mapped_column(JSONVariant, default=dict, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=utcnow,
        onupdate=utcnow,
        nullable=False,
    )
