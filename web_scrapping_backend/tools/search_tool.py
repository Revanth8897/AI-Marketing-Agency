from ddgs import DDGS
from ddgs.exceptions import DDGSException
from langchain_core.tools import tool


@tool
def search_websites(query: str, max_results: int = 50) -> list[str]:
    """Search the web and return website URLs matching the query."""
    urls = []
    try:
        with DDGS() as ddgs:
            for item in ddgs.text(query, max_results=max_results):
                href = item.get("href")
                if href and href not in urls:
                    urls.append(href)
    except DDGSException:
        return []
    return urls


def search_competitor_snippets(query: str, max_results: int = 10) -> list[dict]:
    """Return title, url, and snippet text for competitor search queries."""
    results = []
    try:
        with DDGS() as ddgs:
            for item in ddgs.text(query, max_results=max_results):
                results.append(
                    {
                        "title": item.get("title", ""),
                        "url": item.get("href", ""),
                        "snippet": item.get("body", ""),
                    }
                )
    except DDGSException:
        return []
    return results