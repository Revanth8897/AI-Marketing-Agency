from pydantic import BaseModel, Field


class WebsiteInfo(BaseModel):
    website_name: str = ""
    website_url: str = ""
    location: str = ""
    business_type: str = ""
    services: list[str] = Field(default_factory=list)
    completed_projects: list[str] = Field(default_factory=list)
    reviews_summary: str = ""


class ScrapingPayload(BaseModel):
    source_website: WebsiteInfo
    business_type: str = ""
    similar_websites: list[WebsiteInfo] = Field(default_factory=list)
    competitor_social_data: list[dict] = Field(default_factory=list)
    competitor_posts: list[dict] = Field(default_factory=list)


class AdvertisementRequest(BaseModel):
    website_url: str
    duration_seconds: int = 15
    aspect_ratio: str = "9:16"
    render_video: bool = True


class ContactInfo(BaseModel):
    phone: str | None = None
    email: str | None = None


class SocialMediaInfo(BaseModel):
    instagram: str | None = None
    facebook: str | None = None
    youtube: str | None = None


class BusinessInformation(BaseModel):
    business_name: str
    website_url: str = ""
    business_type: str = ""
    industry: str = ""
    description: str = ""
    location: str = ""
    tagline: str = ""
    unique_selling_points: list[str] = Field(default_factory=list)
    contact: ContactInfo = Field(default_factory=ContactInfo)
    social_media: SocialMediaInfo = Field(default_factory=SocialMediaInfo)


class BusinessInputPayload(BaseModel):
    business_information: BusinessInformation
