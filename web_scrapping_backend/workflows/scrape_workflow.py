from langchain_core.messages import HumanMessage
from graph.builder import build_graph


def run_scrape_workflow(
    url: str,
    instruction: str = "Extract website_name, website_url, location, and business_type.",
) -> dict:
    graph = build_graph()
    result = graph.invoke(
        {
            "messages": [HumanMessage(content=f"{instruction}\nURL: {url}")],
            "business_type": "",
            "max_sites": 1,
            "target_url": url,
            "pending_urls": [],
            "scraped_content": {},
            "results": [],
            "next_agent": "",
        }
    )
    return result["scraped_content"]


def run_scrape_workflow(url: str, max_sites: int = 0) -> dict:
    graph = build_graph()
    result = graph.invoke(
        {
            "messages": [HumanMessage(content=f"Scrape and find similar businesses for: {url}")],
            "business_type": "",
            "max_sites": max_sites,
            "target_url": url,
            "pending_urls": [],
            "scraped_content": {},
            "results": [],
            "next_agent": "",
        },
        config={"recursion_limit": 200},
    )
    results = result["results"]
    return {
        "source_website": results[0] if results else {},
        "business_type": result.get("business_type", ""),
        "similar_websites": results[1:],
    }

    graph = build_graph()
    result = graph.invoke(
        {
            "messages": [HumanMessage(content=f"Scrape and find similar businesses for: {url}")],
            "business_type": "",
            "max_sites": max_sites,
            "target_url": url,
            "pending_urls": [],
            "scraped_content": {},
            "results": [],
            "next_agent": "",
        }
    )
    results = result["results"]
    return {
        "source_website": results[0] if results else {},
        "business_type": result.get("business_type", ""),
        "similar_websites": results[1:],
    }