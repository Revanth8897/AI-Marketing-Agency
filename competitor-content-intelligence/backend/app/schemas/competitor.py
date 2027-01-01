
from pydantic import BaseModel, HttpUrl, ConfigDict, Field


class CompetitorCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    website_url: HttpUrl


class CompetitorResponse(BaseModel):
    id: int
    name: str
    website_url: str

    social_profiles: dict
    discovery_status: str

    model_config = ConfigDict(from_attributes=True)
