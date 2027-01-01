
import logging
from urllib.parse import urlparse

import httpx

from fastapi import HTTPException
from fastapi.responses import StreamingResponse


logger = logging.getLogger(__name__)

ALLOWED_MEDIA_HOST_SUFFIX = ".fbcdn.net"


def validate_media_url(media_url: str) -> None:
    """Allow only HTTPS media URLs from Facebook/Instagram CDN hosts."""

    parsed = urlparse(media_url)

    hostname = (parsed.hostname or "").lower()

    if (
        parsed.scheme != "https"
        or not hostname.endswith(ALLOWED_MEDIA_HOST_SUFFIX)
        or parsed.port not in (None, 443)
    ):
        raise HTTPException(
            status_code=400,
            detail="Unsupported media URL",
        )


async def preview_media(
    media_url: str,
    media_type: str,
    range_header: str | None = None,
):
    """
    Stream remote Instagram media to the local browser.
    Supports HTTP Range requests for video seeking.
    """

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

    if range_header:
        headers["Range"] = range_header

    client = httpx.AsyncClient(
        timeout=60,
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

        if upstream.status_code not in {200, 206}:
            await upstream.aclose()
            await client.aclose()

            raise HTTPException(
                status_code=502,
                detail=f"Instagram media server returned {upstream.status_code}",
            )

        content_type = upstream.headers.get(
            "content-type",
            "application/octet-stream",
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

        response_headers = {}

        for header in (
            "content-length",
            "content-range",
            "accept-ranges",
        ):
            value = upstream.headers.get(header)

            if value:
                response_headers[header] = value

        async def stream_content():
            try:
                async for chunk in upstream.aiter_bytes():
                    yield chunk
            finally:
                await upstream.aclose()
                await client.aclose()

        return StreamingResponse(
            stream_content(),
            status_code=upstream.status_code,
            media_type=content_type,
            headers=response_headers,
        )

    except HTTPException:
        raise

    except Exception as error:
        await client.aclose()

        logger.exception("Media preview failed")

        raise HTTPException(
            status_code=502,
            detail="Unable to stream media",
        ) from error
