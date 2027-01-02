from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class AuditCreateRequest(BaseModel):
    target_input: str = Field(..., min_length=2, example="https://example.com", description="Website URL or brand keyword")
    location: Optional[str] = Field(default="Hyderabad", example="Hyderabad", description="Target city or region")

class AuditResponse(BaseModel):
    id: int
    target_input: str
    location: Optional[str] = None
    status: str
    summary: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class AuditListResponse(BaseModel):
    total: int
    items: List[AuditResponse]
