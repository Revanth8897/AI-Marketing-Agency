
import asyncio
import time
from fastapi import APIRouter, HTTPException

from app.schemas.discovery import (
    CollectRequest,
    DiscoveryRequest,
    DiscoveryResponse,
)
from app.services.collection.collection_service import collect_competitor_posts
from app.services.discovery.social_discovery import (
    discover_social_profiles,
)


router = APIRouter(
    prefix="/api/v1/discovery",
    tags=["Discovery"],
)


@router.post(
    "/social-profiles",
    response_model=DiscoveryResponse,
)
async def discover_company_social_profiles(
    request: DiscoveryRequest,
):

    try:
        result = await discover_social_profiles(
            str(request.website_url)
        )

        return result

    except RuntimeError as error:
        raise HTTPException(
            status_code=502,
            detail=str(error),
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="An unexpected error occurred during website discovery.",
        )


@router.post("/collect")
async def collect_from_websites(request: CollectRequest):
    """Discover social profiles and collect competitor posts/videos concurrently without a database."""
    start = time.perf_counter()

    async def _collect_one(url_str: str) -> tuple[dict, list]:
        try:
            discovered = await discover_social_profiles(url_str)
            profiles = discovered.get("social_profiles", {})
        except Exception as exc:
            return {"website": url_str, "social_profiles": {}, "error": str(exc)}, []

        collected = await asyncio.to_thread(
            collect_competitor_posts,
            social_profiles=profiles,
            days=request.days,
            limit=request.limit,
        )
        site_info = {
            "website": url_str,
            "social_profiles": profiles,
            "platform_status": collected.get("platform_status", {}),
        }
        return site_info, collected.get("posts", [])

    results = await asyncio.gather(*[_collect_one(str(u)) for u in request.website_urls])
    websites = [site for site, _ in results]
    all_posts = [post for _, posts in results for post in posts]

    elapsed = round(time.perf_counter() - start, 2)
    print(f"[timer] /api/v1/discovery/collect took {elapsed}s", flush=True)
    return {"websites": websites, "posts": all_posts, "duration_seconds": elapsed}
