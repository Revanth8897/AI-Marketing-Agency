from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from schemas.advertisement import (
    AdvertisementRequest,
    BusinessInputPayload,
    ScrapingPayload,
    WebsiteInfo,
)
from schemas.video import AdvertisementResult
from workflows.advertisement_workflow import (
    run_advertisement_from_payload,
    run_advertisement_workflow,
)

app = FastAPI(title="Advertisement Generation Agent API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

Path("outputs").mkdir(parents=True, exist_ok=True)
app.mount("/outputs", StaticFiles(directory="outputs"), name="outputs")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/advertisements/generate", response_model=AdvertisementResult)
def generate_advertisement(req: AdvertisementRequest):
    return run_advertisement_workflow(
        website_url=req.website_url,
        duration_seconds=req.duration_seconds,
        aspect_ratio=req.aspect_ratio,
        render_video=req.render_video,
    )


@app.post("/advertisements/from-scraped", response_model=AdvertisementResult)
def generate_from_scraped(
    payload: ScrapingPayload,
    duration_seconds: int = 15,
    aspect_ratio: str = "9:16",
    render_video: bool = True,
):
    return run_advertisement_from_payload(
        payload=payload,
        duration_seconds=duration_seconds,
        aspect_ratio=aspect_ratio,
        render_video=render_video,
    )


@app.post("/advertisements/from-business", response_model=AdvertisementResult)
def generate_from_business(
    body: BusinessInputPayload,
    duration_seconds: int = 15,
    aspect_ratio: str = "9:16",
    render_video: bool = True,
):
    b = body.business_information
    payload = ScrapingPayload(
        source_website=WebsiteInfo(
            website_name=b.business_name,
            website_url=b.website_url,
            location=b.location,
            business_type=f"{b.business_type} ({b.industry}) - {b.description}".strip(" -"),
            services=b.unique_selling_points,
            reviews_summary=b.tagline,
        ),
        business_type=b.business_type,
        similar_websites=[],
    )
    return run_advertisement_from_payload(
        payload=payload,
        duration_seconds=duration_seconds,
        aspect_ratio=aspect_ratio,
        render_video=render_video,
    )
