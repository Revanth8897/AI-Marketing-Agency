from langchain_core.messages import AIMessage
from pydantic import BaseModel, Field

from agents.base import get_llm
from graph.state import AgentState
from tools.scraping_tools import scrape_full_site


class WebsiteInfo(BaseModel):
    website_name: str = Field(description="Name of the website or brand")
    website_url: str = Field(description="URL of the website")
    location: str = Field(description="Business location/address/country if found, otherwise 'Not specified'")
    business_type: str = Field(description="Type of business, e.g. 'IT Services Agency' or 'E-commerce Store'")
    services: list[str] = Field(description="Key services or product categories offered")
    completed_projects: list[str] = Field(description="Notable completed projects, case studies, or clients; empty list if none")
    reviews_summary: str = Field(description="Ratings, testimonials, or review summary if found, otherwise 'Not specified'")


def scraper_node(state: AgentState) -> dict:
    url = state["target_url"]
    existing_results = list(state.get("results") or [])

    try:
        scraped_text = scrape_full_site.invoke({"url": url})
        extractor = get_llm().with_structured_output(WebsiteInfo)
        structured: WebsiteInfo = extractor.invoke(
            f"Extract website_name, website_url, location, business_type, "
            f"services, completed_projects, and reviews_summary for {url} "
            f"from this website content:\n\n{scraped_text[:4500]}"
        )
        data = structured.model_dump()
        last_msg = AIMessage(content=f"Scraped {url}", name="scraper_agent")
    except Exception as exc:
        data = {"website_url": url, "error": str(exc)}
        last_msg = AIMessage(content=f"Failed to scrape {url}: {exc}", name="scraper_agent")

    updates = {
        "messages": [last_msg],
        "target_url": "",
        "scraped_content": data,
        "results": existing_results + [data],
    }
    if not state.get("business_type") and data.get("business_type"):
        updates["business_type"] = data["business_type"]

    return updates
