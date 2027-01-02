import httpx
from config.settings import settings
from schemas.advertisement import ScrapingPayload


def fetch_scraped_data(website_url: str, max_sites: int = 5) -> ScrapingPayload:
    """Fetch website data (Port 8000) and competitor social posts/videos (Port 8002)."""
    scrape_endpoint = f"{settings.scraper_api_url.rstrip('/')}/scrape"
    with httpx.Client(timeout=300) as client:
        response = client.post(scrape_endpoint, json={"url": website_url, "max_sites": max_sites})
        response.raise_for_status()
        data = response.json()

        urls = []
        source_url = data.get("source_website", {}).get("website_url")
        if source_url:
            urls.append(source_url)
        for site in data.get("similar_websites", []):
            u = site.get("website_url")
            if u and "error" not in site and u not in urls:
                urls.append(u)

        if urls:
            collect_endpoint = f"{settings.competitor_api_url.rstrip('/')}/api/v1/discovery/collect"
            try:
                comp_resp = client.post(collect_endpoint, json={"website_urls": urls[:6], "limit": 10})
                if comp_resp.status_code == 200:
                    comp_data = comp_resp.json()
                    data["competitor_social_data"] = comp_data.get("websites", [])
                    data["competitor_posts"] = comp_data.get("posts", [])
                else:
                    print(f"[scraping_service] Competitor API returned {comp_resp.status_code}", flush=True)
            except Exception as exc:
                print(f"[scraping_service] Skipping competitor API ({exc})", flush=True)

    return ScrapingPayload.model_validate(data)
