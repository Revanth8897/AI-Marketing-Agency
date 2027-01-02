from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlparse
from langchain_core.messages import AIMessage

from graph.state import AgentState
from tools.search_tool import search_websites

SKIP_DOMAINS = {
    "wikipedia.org", "grokipedia.com", "youtube.com", "facebook.com",
    "instagram.com", "linkedin.com", "twitter.com", "x.com",
    "pinterest.com", "justdial.com", "indiamart.com", "ambitionbox.com", "f6s.com",
}


def discovery_node(state: AgentState) -> dict:
    max_sites = state.get("max_sites") or 20
    source = (state.get("results") or [{}])[0]
    seed_url = source.get("website_url", "")
    seed_domain = urlparse(seed_url).netloc.lower().removeprefix("www.")
    business_type = state.get("business_type", "")

    raw_loc = source.get("location", "")
    location = (
        ""
        if any(w in raw_loc.lower() for w in ("not ", "unknown", "n/a", "requires")) or len(raw_loc) > 40
        else raw_loc
    )

    clean_type = business_type.replace("/", " ").split("(")[0].strip()
    queries = [
        f"{clean_type} {location}".strip(),
        f"{clean_type} official website {location}".strip(),
        f"{clean_type} online store {location}".strip(),
        f"{clean_type} services {location}".strip(),
        f"top {clean_type} {location}".strip(),
    ]

    def _run_search(query: str) -> list[str]:
        return search_websites.invoke({"query": query, "max_results": 30})

    with ThreadPoolExecutor(max_workers=5) as pool:
        all_batches = list(pool.map(_run_search, queries))

    seen = {seed_domain} if seed_domain else set()
    urls = []
    for batch in all_batches:
        for u in batch:
            parsed = urlparse(u)
            domain = parsed.netloc.lower().removeprefix("www.")
            if not domain or domain in seen or any(skip in domain for skip in SKIP_DOMAINS):
                continue
            seen.add(domain)
            urls.append(f"{parsed.scheme or 'https'}://{parsed.netloc}/")
            if max_sites > 0 and len(urls) >= max_sites:
                break
        if max_sites > 0 and len(urls) >= max_sites:
            break

    return {
        "messages": [AIMessage(content=f"Discovered {len(urls)} websites.", name="discovery_agent")],
        "pending_urls": urls,
    }
