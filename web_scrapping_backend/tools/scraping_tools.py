from urllib.parse import urljoin, urlparse
import httpx
from bs4 import BeautifulSoup
from langchain_core.tools import tool

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}

TARGET_KEYWORDS = (
    "service", "product", "project", "portfolio", "work",
    "case", "review", "testimonial", "about", "contact",
)


def _fetch_soup(client: httpx.Client, url: str) -> tuple[BeautifulSoup, str]:
    response = client.get(url)
    response.raise_for_status()
    soup = BeautifulSoup(response.text, "lxml")
    for tag in soup(["script", "style", "noscript"]):
        tag.decompose()
    text = soup.get_text(separator="\n", strip=True)
    return soup, text


@tool
def scrape_url(url: str) -> str:
    """Fetch a single web page and return its cleaned text content."""
    with httpx.Client(timeout=15, follow_redirects=True, headers=HEADERS) as client:
        _, text = _fetch_soup(client, url)
    return text[:8000]


@tool
def scrape_full_site(url: str) -> str:
    """Fetch the homepage plus up to 4 relevant subpages (services, projects, reviews, about)."""
    base_domain = urlparse(url).netloc.lower().removeprefix("www.")
    sections = []

    with httpx.Client(timeout=6, follow_redirects=True, headers=HEADERS) as client:
        home_soup, home_text = _fetch_soup(client, url)
        sections.append(f"[PAGE: {url}]\n{home_text[:2500]}")

        subpages = []
        for a in home_soup.find_all("a", href=True):
            full_url = urljoin(url, a["href"]).split("#")[0]
            parsed = urlparse(full_url)
            domain = parsed.netloc.lower().removeprefix("www.")
            label = f"{full_url} {a.get_text(' ', strip=True)}".lower()

            if (
                domain == base_domain
                and full_url.rstrip("/") != url.rstrip("/")
                and full_url not in subpages
                and any(kw in label for kw in TARGET_KEYWORDS)
            ):
                subpages.append(full_url)
            if len(subpages) >= 2:
                break

        for sub_url in subpages:
            try:
                _, sub_text = _fetch_soup(client, sub_url)
                sections.append(f"[PAGE: {sub_url}]\n{sub_text[:1200]}")
            except httpx.HTTPError:
                continue

    return "\n\n".join(sections)[:5000]