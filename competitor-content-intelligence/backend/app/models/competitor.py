
from datetime import datetime, timezone

from sqlalchemy import String, DateTime, Integer, JSON
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Competitor(Base):
    __tablename__ = "competitors"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        index=True
    )

    website_url: Mapped[str] = mapped_column(
        String(500),
        nullable=False
    )

    social_profiles: Mapped[dict] = mapped_column(
        JSON,
        nullable=False,
        default=lambda: {
            "instagram": None,
            "facebook": None,
            "youtube": None,
            "tiktok": None,
            "twitter": None
        }
    )

    discovery_status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="pending"
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )
