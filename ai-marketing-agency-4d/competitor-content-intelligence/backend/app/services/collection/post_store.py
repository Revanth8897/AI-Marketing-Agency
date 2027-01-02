
from app.schemas.social_post import SocialPost


# Temporary storage. Data disappears when the backend restarts.
_COLLECTIONS: dict[int, dict] = {}


def save_collection(
    competitor_id: int,
    posts: list[SocialPost],
) -> None:
    _COLLECTIONS[competitor_id] = {
        "competitor_id": competitor_id,
        "posts": posts,
        "total_posts": len(posts),
    }


def get_competitor_collection(
    competitor_id: int,
) -> dict | None:
    return _COLLECTIONS.get(competitor_id)


def update_collection_status(
    competitor_id: int,
    status: str,
    error: str | None = None,
) -> None:
    collection = _COLLECTIONS.setdefault(
        competitor_id,
        {
            "competitor_id": competitor_id,
            "posts": [],
            "total_posts": 0,
        },
    )

    collection["status"] = status

    if error:
        collection["error"] = error
