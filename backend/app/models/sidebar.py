from sqlalchemy import Boolean, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.constants import SidebarPosition
from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class SidebarItem(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "sidebar_items"

    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    image: Mapped[str | None] = mapped_column(String(500), nullable=True)
    link: Mapped[str | None] = mapped_column(String(300), nullable=True)
    widget_type: Mapped[str] = mapped_column(String(60), nullable=False, index=True)
    position: Mapped[str] = mapped_column(
        String(20),
        default=SidebarPosition.RIGHT.value,
        nullable=False,
        index=True,
    )
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_visible: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False, index=True)
