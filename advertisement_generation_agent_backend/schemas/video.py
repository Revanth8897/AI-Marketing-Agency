from pydantic import BaseModel


class AdvertisementResult(BaseModel):
    website_name: str
    analysis: dict
    strategy: dict
    storyboard: dict
    storyboard_path: str
    video_path: str | None = None
    video_url: str | None = None
    duration_seconds: float | None = None
