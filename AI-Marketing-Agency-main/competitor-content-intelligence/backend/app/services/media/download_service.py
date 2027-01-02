import logging

import httpx

from fastapi import HTTPException
from fastapi.responses import StreamingResponse

from app.services.media.preview_service import validate_media_url


logger = logging.getLogger(__name__)


async def download_media(
    media_url: str,
    media_type: str,
    post_id: str,
):
    """Stream selected Instagram media as a browser download."""

    validate_media_url(media_url)

    if media_type not in {"video", "image"}:
        raise HTTPException(
            status_code=400,
            detail="Unsupported media type",
        )

    headers = {
        "User-Agent": "Mozilla/5.0",
        "Referer": "https://www.instagram.com/",
    }

    client = httpx.AsyncClient(
        timeout=120,
        follow_redirects=False,
    )

    try:
        upstream = await client.send(
            client.build_request(
                "GET",
                media_url,
                headers=headers,
            ),
            stream=True,
        )

        if upstream.status_code != 200:
            await upstream.aclose()
            await client.aclose()

            raise HTTPException(
                status_code=502,
                detail="Unable to retrieve media from Instagram",
            )

        content_type = upstream.headers.get(
            "content-type",
            "",
        )

        if not content_type.startswith(
            "video/" if media_type == "video" else "image/"
        ):
            await upstream.aclose()
            await client.aclose()

            raise HTTPException(
                status_code=502,
                detail="Unexpected media content type",
            )

        extension = (
            ".mp4" if media_type == "video"
            else ".jpg"
        )

        filename = f"{post_id}_{media_type}{extension}"

        async def stream_content():
            try:
                async for chunk in upstream.aiter_bytes():
                    yield chunk
            finally:
                await upstream.aclose()
                await client.aclose()

        return StreamingResponse(
            stream_content(),
            media_type=content_type,
            headers={
                "Content-Disposition": (
                    f'attachment; filename="{filename}"'
                ),
                "Cache-Control": "no-store",
            },
        )

    except HTTPException:
        raise

    except Exception as error:
        await client.aclose()

        logger.exception("Media download failed")

        raise HTTPException(
            status_code=502,
            detail="Unable to download media",
        ) from error