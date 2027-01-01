
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class PostMetrics(BaseModel):
    views: int | None = None
    likes: int | None = None
    comments: int | None = None
    shares: int | None = None
    reach: int | None = None


class PostMedia(BaseModel):
    media_type: Literal["image", "video", "document", "unknown"] = "unknown"
    media_url: str | None = None
    thumbnail_url: str | None = None
    position: int | None = None


class PostComment(BaseModel):
    username: str | None = None
    text: str
    published_at: datetime | None = None
    likes: int | None = None


class SocialPost(BaseModel):
    model_config = ConfigDict(extra="ignore")

    platform: Literal[
        "instagram",
        "youtube",
        "tiktok",
        "facebook", 
        "x",
    ]

    post_id: str | None = None
    post_url: str
    account_name: str | None = None

    caption: str | None = None
    hashtags: list[str] = Field(default_factory=list)

    published_at: datetime | None = None

    media_type: Literal[
        "video",
        "reel",
        "image",
        "carousel",
        "text",
        "document",
        "short",
        "unknown",
    ] = "unknown"

    media_items: list[PostMedia] = Field(default_factory=list)
    comments_details: list[PostComment] = Field(default_factory=list)

    metrics: PostMetrics = Field(default_factory=PostMetrics)

    # Backward compatibility with existing collectors.
    media_download_url: str | None = None

    performance_score: float | None = None
