
from pydantic import BaseModel, HttpUrl


class DiscoveryRequest(BaseModel):
    website_url: HttpUrl


class SocialProfiles(BaseModel):
    instagram: str | None = None
    facebook: str | None = None
    youtube: str | None = None
    tiktok: str | None = None
    twitter: str | None = None


class DiscoveryResponse(BaseModel):
    website: str
    social_profiles: SocialProfiles
