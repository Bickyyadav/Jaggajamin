from datetime import datetime
from decimal import Decimal
import uuid

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.constants import PropertyStatus
from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class Property(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "properties"
    __table_args__ = (
        Index("ix_properties_status_featured_created", "status", "is_featured", "created_at"),
        Index("ix_properties_location_filters", "province", "district", "municipality"),
    )

    title: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    slug: Mapped[str] = mapped_column(String(280), unique=True, nullable=False, index=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)

    property_type: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    listing_type: Mapped[str] = mapped_column(String(30), nullable=False, index=True)
    price: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False, index=True)
    currency: Mapped[str] = mapped_column(String(10), default="NPR", nullable=False)

    province: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    district: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    municipality: Mapped[str] = mapped_column(String(120), nullable=False, index=True)
    area_name: Mapped[str | None] = mapped_column(String(150), nullable=True, index=True)
    address: Mapped[str] = mapped_column(String(300), nullable=False)
    latitude: Mapped[Decimal | None] = mapped_column(Numeric(10, 7), nullable=True)
    longitude: Mapped[Decimal | None] = mapped_column(Numeric(10, 7), nullable=True)

    bedrooms: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    bathrooms: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    kitchens: Mapped[int | None] = mapped_column(Integer, nullable=True)
    parking_spaces: Mapped[int | None] = mapped_column(Integer, nullable=True)

    land_area: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True, index=True)
    built_area: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    land_area_unit: Mapped[str | None] = mapped_column(String(30), nullable=True)
    built_area_unit: Mapped[str | None] = mapped_column(String(30), nullable=True)

    property_condition: Mapped[str | None] = mapped_column(String(50), nullable=True)
    furnishing_status: Mapped[str | None] = mapped_column(String(50), nullable=True)
    facing_direction: Mapped[str | None] = mapped_column(String(30), nullable=True)
    ownership_type: Mapped[str | None] = mapped_column(String(40), nullable=True)

    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    status: Mapped[str] = mapped_column(
        String(30),
        default=PropertyStatus.DRAFT.value,
        nullable=False,
        index=True,
    )
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    category_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("categories.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    location_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("locations.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    agent_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("agents.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    created_by: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )
    deleted_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        index=True,
    )

    category: Mapped["Category | None"] = relationship(
        "Category",
        back_populates="properties",
        lazy="selectin",
    )
    location: Mapped["Location | None"] = relationship(
        "Location",
        back_populates="properties",
        lazy="selectin",
    )
    agent: Mapped["Agent | None"] = relationship(
        "Agent",
        back_populates="properties",
        lazy="selectin",
    )
    creator: Mapped["User | None"] = relationship("User", foreign_keys=[created_by])
    images: Mapped[list["PropertyImage"]] = relationship(
        "PropertyImage",
        back_populates="property",
        cascade="all, delete-orphan",
        order_by="PropertyImage.sort_order",
        lazy="selectin",
    )
    inquiries: Mapped[list["Inquiry"]] = relationship("Inquiry", back_populates="property")
    favorites: Mapped[list["Favorite"]] = relationship(
        "Favorite",
        back_populates="property",
        cascade="all, delete-orphan",
    )
