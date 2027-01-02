
import logging

from app.services.collectors.instagram_collector import (
    collect_instagram_posts,
)

logger = logging.getLogger(__name__)


def collect_competitor_posts(
    social_profiles: dict,
    days: int = 150,
    limit: int = 20,
) -> dict:

    results = {
        "posts": [],
        "platform_status": {},
    }

    # Instagram
    instagram_url = social_profiles.get("instagram")

    if instagram_url:
        try:
            posts = collect_instagram_posts(
                profile_url=instagram_url,
                days=days,
                limit=limit,
                include_comments=False,
            )

            results["posts"].extend(posts)

            results["platform_status"]["instagram"] = {
                "status": "completed",
                "posts_collected": len(posts),
            }

        except Exception as error:
            logger.exception("Instagram collection failed")

            results["platform_status"]["instagram"] = {
                "status": "failed",
                "error": str(error),
            }
    else:
        results["platform_status"]["instagram"] = {
            "status": "skipped",
            "reason": "Instagram profile not available",
        }

    # Other platforms will be connected after their collectors
    # are implemented.
    for platform in ("youtube", "facebook", "tiktok", "twitter"):

        if social_profiles.get(platform):
            results["platform_status"][platform] = {
                "status": "not_implemented",
                "reason": "Collector is not implemented yet",
            }
        else:
            results["platform_status"][platform] = {
                "status": "skipped",
                "reason": "Social profile not available",
            }

    results["total_posts"] = len(results["posts"])

    return results
