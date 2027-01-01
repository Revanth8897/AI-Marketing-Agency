
import logging
import re

from datetime import datetime, timedelta, timezone
from itertools import islice
from urllib.parse import urlparse

import instaloader

from app.schemas.social_post import (
    PostComment,
    PostMedia,
    PostMetrics,
    SocialPost,
)
from app.services.ranking.ranking_service import rank_posts


logger = logging.getLogger(__name__)


INSTAGRAM_HOSTS = {
    "instagram.com",
    "www.instagram.com",
}


def extract_instagram_username(profile_url: str) -> str:
    parsed = urlparse(profile_url)

    if parsed.scheme not in {"http", "https"}:
        raise ValueError(
            "Instagram profile URL must start with http:// or https://"
        )

    if parsed.netloc.lower() not in INSTAGRAM_HOSTS:
        raise ValueError("This is not a valid Instagram URL.")

    parts = [part for part in parsed.path.split("/") if part]

    if len(parts) != 1:
        raise ValueError(
            "Please provide an Instagram profile URL, not a post URL."
        )

    username = parts[0].lstrip("@")

    if not re.fullmatch(r"[A-Za-z0-9._]+", username):
        raise ValueError("Invalid Instagram username.")

    return username


def _get_media_items(post) -> list[PostMedia]:
    """
    Extract individual media items from an Instagram post.

    Supports:
    - Single images
    - Single videos
    - Carousel images
    - Carousel videos
    """

    media_items = []

    try:
        if post.typename == "GraphSidecar":
            for position, node in enumerate(post.get_sidecar_nodes(), start=1):
                is_video = bool(node.is_video)

                media_url = (
                    node.video_url if is_video else node.display_url
                )

                media_items.append(
                    PostMedia(
                        media_type="video" if is_video else "image",
                        media_url=media_url,
                        thumbnail_url=node.display_url,
                        position=position,
                    )
                )

        else:
            is_video = bool(post.is_video)

            media_url = (
                post.video_url if is_video else post.url
            )

            media_items.append(
                PostMedia(
                    media_type="video" if is_video else "image",
                    media_url=media_url,
                    thumbnail_url=post.url,
                    position=1,
                )
            )

    except Exception:
        logger.warning(
            "Could not extract all media items for post %s",
            post.shortcode,
            exc_info=True,
        )

    return media_items


def _get_post_type(post) -> str:
    if post.typename == "GraphSidecar":
        return "carousel"

    if post.is_video:
        if getattr(post, "product_type", None) == "clips":
            return "reel"

        return "video"

    return "image"


def _collect_post_comments(
    post,
    max_comments: int = 50,
) -> list[PostComment]:
    """
    Retrieve available comment text for one selected post.

    The comments count is collected separately from post.comments.
    """

    comments = []

    try:
        for comment in islice(post.get_comments(), max_comments):
            created_at = getattr(comment, "created_at_utc", None)

            if created_at and created_at.tzinfo is None:
                created_at = created_at.replace(tzinfo=timezone.utc)

            owner = getattr(comment, "owner", None)

            comments.append(
                PostComment(
                    username=getattr(owner, "username", None),
                    text=comment.text,
                    published_at=created_at,
                    likes=getattr(comment, "likes_count", None),
                )
            )

    except Exception:
        logger.warning(
            "Could not retrieve comments for post %s",
            post.shortcode,
            exc_info=True,
        )

    return comments


def collect_instagram_posts(
    profile_url: str,
    days: int = 150,
    limit: int = 20,
    max_posts_to_scan: int = 500,
    include_comments: bool = True,
    max_comments_per_post: int = 50,
) -> list[SocialPost]:
    """
    Collect and rank recent Instagram posts.

    - Scans posts from an accessible Instagram profile.
    - Filters posts to the requested date range.
    - Supports images, videos, Reels and carousels.
    - Ranks posts using the shared ranking service.
    - Retrieves comment text only for selected posts.
    - Does not download media or persist posts to PostgreSQL.
    """

    if days <= 0:
        raise ValueError("days must be greater than zero.")

    if limit <= 0:
        raise ValueError("limit must be greater than zero.")

    if max_posts_to_scan <= 0:
        raise ValueError(
            "max_posts_to_scan must be greater than zero."
        )

    if max_comments_per_post < 0:
        raise ValueError(
            "max_comments_per_post cannot be negative."
        )

    username = extract_instagram_username(profile_url)

    now = datetime.now(timezone.utc)
    cutoff = now - timedelta(days=days)

    loader = instaloader.Instaloader(quiet=True)

    try:
        profile = instaloader.Profile.from_username(
            loader.context,
            username,
        )

        logger.warning(
            "INSTAGRAM PROFILE: username=%s private=%s posts=%s",
            profile.username,
            profile.is_private,
            profile.mediacount,
        )

        collected_posts: list[SocialPost] = []
        original_posts = {}

        scanned_posts = 0
        posts_in_date_range = 0
        video_posts = 0
        video_media_items = 0

        for index, post in enumerate(profile.get_posts()):

            if index >= max_posts_to_scan:
                break

            scanned_posts += 1

            published_at = post.date_utc

            if published_at.tzinfo is None:
                published_at = published_at.replace(
                    tzinfo=timezone.utc
                )
                
            logger.warning(
                "INSTAGRAM DATE DEBUG: username=%s shortcode=%s"
                " published_at=%s cutoff=%s now=%s typename=%s",
                username,
                post.shortcode,
                published_at,
                cutoff,
                now,
                post.typename,
            )

            logger.info(
                "INSTAGRAM SCANNED POST: shortcode=%s date=%s type=%s is_video=%s",
                post.shortcode,
                published_at,
                post.typename,
                post.is_video,
            )

            # Profile posts are normally returned newest first.
            if published_at < cutoff:
                logger.warning(
                    "INSTAGRAM CUTOFF REACCHED: post_date=%s cutoff=%s",
                    published_at,
                    cutoff,
                )
                break

            if published_at > now:
                continue

            posts_in_date_range += 1

            post_type = _get_post_type(post)
            all_media_items = _get_media_items(post)

            video_items = [
                item
                for item in all_media_items
                if item.media_type == "video"
            ]

            if video_items:
                video_posts += 1

            video_media_items += len(video_items)

            if not video_items:
                continue

            media_items = video_items

            if post_type == "carousel":
                post_type = "video"

            if post_type == "reel":
                post_url = (
                    f"https://www.instagram.com/reel/"
                    f"{post.shortcode}/"
                )
            else:
                post_url = (
                    f"https://www.instagram.com/p/"
                    f"{post.shortcode}/"
                )

            video_views = None

            if post.is_video:
                try:
                    video_views = post.video_view_count
                except Exception:
                    pass

            # Preserve the legacy field for existing video download code.
            first_video_url = next(
                (
                    item.media_url
                    for item in media_items
                    if item.media_type == "video"
                ),
                None,
            )

            social_post = SocialPost(
                platform="instagram",
                account_name=profile.username,
                post_id=post.shortcode,
                post_url=post_url,
                caption=post.caption or "",
                hashtags=list(post.caption_hashtags or []),
                published_at=published_at,
                media_type=post_type,
                media_items=media_items,
                metrics=PostMetrics(
                    views=video_views,
                    likes=post.likes,
                    comments=post.comments,
                    shares=None,
                    reach=None,
                ),
                media_download_url=first_video_url,
            )

            collected_posts.append(social_post)

            # Keep original Instaloader objects temporarily in memory.
            original_posts[post.shortcode] = post

        logger.warning(
            "INSTAGRAM SCAN SUMMARY: username=%s scanned=%s "
            "within_date_range=%s video_posts=%s video_media_items=%s "
            "eligible_posts=%s",
            username,
            scanned_posts,
            posts_in_date_range,
            video_posts,
            video_media_items,
            len(collected_posts),
        )

        # Rank and select the top 10 posts.
        top_posts = rank_posts(
            posts=collected_posts,
            limit=limit,
            days=days,
            now=now,
        )

        # Fetch actual comment text only for selected posts.
        if include_comments:
            for social_post in top_posts:
                original_post = original_posts.get(
                    social_post.post_id
                )

                if original_post is None:
                    continue

                social_post.comments_details = _collect_post_comments(
                    original_post,
                    max_comments=max_comments_per_post,
                )

        return top_posts

    except Exception as error:
        raise RuntimeError(
            f"Instagram collection failed for @{username}: {error}"
        ) from error
