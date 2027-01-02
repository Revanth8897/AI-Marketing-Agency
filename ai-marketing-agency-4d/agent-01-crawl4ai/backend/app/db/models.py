from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime, timezone
from app.db.database import Base

class BrandAudit(Base):
    __tablename__ = "brand_audits"

    id = Column(Integer, primary_key=True, index=True)
    target_input = Column(String(500), index=True, nullable=False)
    location = Column(String(200), nullable=True)
    status = Column(String(50), default="completed", nullable=False)
    summary = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
