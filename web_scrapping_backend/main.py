import time
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl
from workflows.scrape_workflow import run_scrape_workflow

app = FastAPI(title="Multi-Agent Scraper API")

# Allows requests from a web frontend (e.g., React/HTML on another port)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ScrapeRequest(BaseModel):
    url: HttpUrl
    max_sites: int = 2

class DiscoverRequest(BaseModel):
    business_type: str = "Food shop specializing in Indian Pickles, Condiments, Hot Snacks, Traditional Sweets, and regional items."
    max_sites: int = 0




@app.post("/discover-and-scrape")
def discover_and_scrape(req: DiscoverRequest):
    results = run_discover_and_scrape(req.business_type, req.max_sites)
    return {"business_type": req.business_type, "count": len(results), "results": results}

@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/scrape")
def scrape(req: ScrapeRequest):
    start = time.perf_counter()
    data = run_scrape_workflow(str(req.url), req.max_sites)
    elapsed = round(time.perf_counter() - start, 2)
    print(f"[timer] /scrape took {elapsed}s", flush=True)
    return {**data, "duration_seconds": elapsed}