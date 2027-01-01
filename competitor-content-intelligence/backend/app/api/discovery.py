
from fastapi import APIRouter, HTTPException

from app.schemas.discovery import (
    DiscoveryRequest,
    DiscoveryResponse,
)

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
