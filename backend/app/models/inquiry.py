import uuid

from sqlalchemy import ForeignKey, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.constants import InquiryStatus, InquiryType
from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class Inquiry(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "inquiries"

    property_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("properties.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    user_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    customer_name: Mapped[str] = mapped_column(String(150), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    phone: Mapped[str] = mapped_column(String(30), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    inquiry_type: Mapped[str] = mapped_column(
        String(50),
        default=InquiryType.PROPERTY_INQUIRY.value,
        nullable=False,
    )
    status: Mapped[str] = mapped_column(
        String(30),
        default=InquiryStatus.NEW.value,
        nullable=False,
        index=True,
    )
    assigned_agent_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("agents.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    admin_notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    property: Mapped["Property | None"] = relationship(
        "Property",
        back_populates="inquiries",
        lazy="selectin",
    )
    user: Mapped["User | None"] = relationship("User", back_populates="inquiries")
    assigned_agent: Mapped["Agent | None"] = relationship(
        "Agent",
        back_populates="inquiries",
        lazy="selectin",
    )
