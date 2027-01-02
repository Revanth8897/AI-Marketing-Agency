import json
import time
from pathlib import Path
from uuid import uuid4

from langchain_core.messages import HumanMessage

from config.settings import settings
from graph.builder import build_graph
from schemas.advertisement import ScrapingPayload
from schemas.storyboard import Storyboard
from services.rendering_service import render_storyboard_video
from services.scraping_service import fetch_scraped_data


def run_advertisement_from_payload(
    payload: ScrapingPayload,
    duration_seconds: int = 15,
    aspect_ratio: str = "9:16",
    render_video: bool = True,
) -> dict:
    start = time.perf_counter()
    graph = build_graph()
    result = graph.invoke(
        {
            "messages": [HumanMessage(content=f"Create ad for {payload.source_website.website_name}")],
            "website_url": payload.source_website.website_url,
            "duration_seconds": duration_seconds,
            "aspect_ratio": aspect_ratio,
            "scraping_data": payload.model_dump(),
            "analysis": {},
            "strategy": {},
            "storyboard": {},
            "next_agent": "",
        }
    )

    storyboard = Storyboard.model_validate(result["storyboard"])
    sb_dir = Path(settings.output_dir) / "storyboards"
    sb_dir.mkdir(parents=True, exist_ok=True)
    sb_path = sb_dir / f"storyboard_{uuid4().hex[:8]}.json"
    sb_path.write_text(json.dumps(storyboard.model_dump(), indent=2), encoding="utf-8")

    video_path = None
    if render_video:
        brand_name = payload.source_website.website_name or "Brand"
        video_path = render_storyboard_video(storyboard, brand_name)

    elapsed = round(time.perf_counter() - start, 2)
    print(f"[timer] ad workflow took {elapsed}s", flush=True)

    return {
        "website_name": payload.source_website.website_name,
        "analysis": result["analysis"],
        "strategy": result["strategy"],
        "storyboard": result["storyboard"],
        "storyboard_path": str(sb_path),
        "video_path": video_path,
        "video_url": f"/{video_path}" if video_path else None,
        "duration_seconds": elapsed,
    }


def run_advertisement_workflow(
    website_url: str,
    duration_seconds: int = 15,
    aspect_ratio: str = "9:16",
    render_video: bool = True,
) -> dict:
    payload = fetch_scraped_data(website_url)
    return run_advertisement_from_payload(
        payload=payload,
        duration_seconds=duration_seconds,
        aspect_ratio=aspect_ratio,
        render_video=render_video,
    )
