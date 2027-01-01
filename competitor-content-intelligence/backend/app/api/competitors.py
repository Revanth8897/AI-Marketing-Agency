
import logging

from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    HTTPException,
    Request,
    status,
)
from sqlalchemy.orm import Session

from app.api.dependencies import get_db
from app.models.competitor import Competitor
from app.schemas.competitor import CompetitorCreate, CompetitorResponse

from app.services.discovery.social_discovery import discover_social_profiles
from app.services.collection.collection_service import collect_competitor_posts
from app.services.collection.post_store import (
    save_collection,
    update_collection_status,
    get_competitor_collection,
)

from app.services.media.preview_service import preview_media
from app.services.media.download_service import download_media


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/v1/competitors",
    tags=["Competitors"],
)


def run_social_collection(
    competitor_id: int,
    social_profiles: dict,
):
    update_collection_status(competitor_id, "processing")

    logger.warning(
        "COLLECTION PROFILES for competitor %s: %r",
        competitor_id,
        social_profiles,
    )

    try:
        result = collect_competitor_posts(
            social_profiles=social_profiles,
            days=150,
            limit=20,
        )

        logger.warning(
            "COLLECTION PLATFORM RESULTS for competitor %s: %r",
            competitor_id,
            result.get("platform_status"),
        )

        save_collection(
            competitor_id=competitor_id,
            posts=result["posts"],
        )

        platform_status = result.get("platform_status", {})
        instagram_status = platform_status.get("instagram", {})
        instagram_state = instagram_status.get("status")

        if instagram_state == "failed":
            error_message = instagram_status.get(
                "error",
                "Instagram collection failed.",
            )

            update_collection_status(
                competitor_id,
                "failed",
                error_message,
            )

            logger.error(
                "Instagram collection failed for competitor %s: %s",
                competitor_id,
                error_message,
            )

        elif instagram_state == "skipped":
            update_collection_status(
                competitor_id,
                "failed",
                "Instagram profile is not available.",
            )

        else:
            update_collection_status(
                competitor_id,
                "completed",
            )

        logger.info(
            "Collection finished for competitor %s: %s posts",
            competitor_id,
            result["total_posts"],
        )

    except Exception as error:
        logger.exception(
            "Social collection failed for competitor %s",
            competitor_id,
        )

        update_collection_status(
            competitor_id,
            "failed",
            str(error),
        )


@router.post(
    "/",
    response_model=CompetitorResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_competitor(
    competitor_data: CompetitorCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    competitor = Competitor(
        name=competitor_data.name.strip(),
        website_url=str(competitor_data.website_url),
        discovery_status="pending",
    )

    db.add(competitor)
    db.commit()
    db.refresh(competitor)

    try:
        discovery_result = await discover_social_profiles(
            competitor.website_url
        )

        competitor.social_profiles = discovery_result["social_profiles"]
        competitor.discovery_status = "completed"

        db.commit()
        db.refresh(competitor)

        update_collection_status(
            competitor.id,
            "pending",
        )

        background_tasks.add_task(
            run_social_collection,
            competitor.id,
            dict(competitor.social_profiles or {}),
        )

    except Exception:
        logger.exception(
            "Website discovery failed for competitor %s",
            competitor.id,
        )

        competitor.discovery_status = "failed"
        db.commit()
        db.refresh(competitor)

    return competitor


@router.get("/{competitor_id}/posts")
def get_competitor_posts(competitor_id: int):
    collection = get_competitor_collection(competitor_id)

    if collection is None:
        return {
            "competitor_id": competitor_id,
            "collection_status": "pending",
            "total_posts": 0,
            "posts": [],
        }

    return collection


@router.get("/{competitor_id}/posts/{post_id}/media/{position}")
async def preview_competitor_media(
    competitor_id: int,
    post_id: str,
    position: int,
    request: Request,
):
    collection = get_competitor_collection(competitor_id)

    if collection is None:
        raise HTTPException(
            status_code=404,
            detail="Collection not found",
        )

    post = next(
        (
            item for item in collection["posts"]
            if item.post_id == post_id
        ),
        None,
    )

    if post is None:
        raise HTTPException(
            status_code=404,
            detail="Post not found",
        )

    media = next(
        (
            item for item in post.media_items
            if item.position == position
        ),
        None,
    )

    if media is None or not media.media_url:
        raise HTTPException(
            status_code=404,
            detail="Media not found",
        )

    return await preview_media(
        media_url=media.media_url,
        media_type=media.media_type,
        range_header=request.headers.get("range"),
    )


@router.post("/{competitor_id}/collect")
def trigger_collection(
    competitor_id: int,
    db: Session = Depends(get_db),
):
    competitor = db.query(Competitor).filter(
        Competitor.id == competitor_id
    ).first()

    if not competitor:
        raise HTTPException(
            status_code=404,
            detail="Competitor not found",
        )

    profiles = dict(competitor.social_profiles or {})

    update_collection_status(
        competitor_id,
        "pending",
    )

    run_social_collection(
        competitor_id,
        profiles,
    )

    collection = get_competitor_collection(competitor_id)

    return collection


@router.get(
    "/{competitor_id}/posts/{post_id}/media/{position}/download"
)
async def download_competitor_media(
    competitor_id: int,
    post_id: str,
    position: int,
):
    collection = get_competitor_collection(competitor_id)

    if collection is None:
        raise HTTPException(
            status_code=404,
            detail="Collection not found",
        )

    post = next(
        (
            item for item in collection["posts"]
            if item.post_id == post_id
        ),
        None,
    )

    if post is None:
        raise HTTPException(
            status_code=404,
            detail="Post not found",
        )

    media = next(
        (
            item for item in post.media_items
            if item.position == position
        ),
        None,
    )

    if media is None or not media.media_url:
        raise HTTPException(
            status_code=404,
            detail="Media not found",
        )

    return await download_media(
        media_url=media.media_url,
        media_type=media.media_type,
        post_id=post_id,
    )
