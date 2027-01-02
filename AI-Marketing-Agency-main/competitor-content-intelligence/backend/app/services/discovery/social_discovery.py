
import re
from urllib.parse import urljoin, urlparse

from crawl4ai import AsyncWebCrawler


SOCIAL_PLATFORMS = {
    "instagram": ["instagram.com"],
    "facebook": ["facebook.com"],
    "youtube": ["youtube.com", "youtu.be"],
    "tiktok": ["tiktok.com"],
    "twitter": ["x.com", "twitter.com"],
}

CONTACT_PAGE_KEYWORDS = [
    "contact",
    "about",
    "location",
    "find-us",
    "our-story",
    "reach-us",
]


def get_domain(url: str) -> str:
    return urlparse(url).netloc.lower().removeprefix("www.")


def collect_urls(result) -> list[str]:
    urls = []

    links = result.links or {}

    for group in ["internal", "external"]:
        for item in links.get(group, []):
            if isinstance(item, dict):
                href = item.get("href")

                if href:
                    urls.append(href)

    html = result.html or ""

    html_urls = re.findall(
        r"""href\s*=\s*["']([^"']+)["']""",
        html,
        re.IGNORECASE,
    )

    urls.extend(html_urls)

    return list(dict.fromkeys(urls))


def extract_social_profiles(
    urls: list[str],
    base_url: str,
) -> dict:

    profiles = {
        platform: []
        for platform in SOCIAL_PLATFORMS
    }

    for url in urls:
        full_url = urljoin(base_url, url.strip())
        parsed = urlparse(full_url)

        domain = parsed.netloc.lower().removeprefix("www.")

        if parsed.scheme not in ["http", "https"]:
            continue

        for platform, domains in SOCIAL_PLATFORMS.items():
            if any(
                domain == social_domain
                or domain.endswith("." + social_domain)
                for social_domain in domains
            ):
                path = parsed.path.lower()

                if any(
                    item in path
                    for item in [
                        "/share",
                        "/intent/",
                        "/login",
                        "/signup",
                    ]
                ):
                    continue

                if full_url not in profiles[platform]:
                    profiles[platform].append(full_url)

    return {
        platform: urls[0] if urls else None
        for platform, urls in profiles.items()
    }


def find_relevant_pages(
    urls: list[str],
    website_url: str,
) -> list[str]:

    website_domain = get_domain(website_url)

    pages = []

    for url in urls:
        full_url = urljoin(website_url, url)
        parsed = urlparse(full_url)

        if parsed.scheme not in ["http", "https"]:
            continue

        if get_domain(full_url) != website_domain:
            continue

        path = parsed.path.lower()

        if any(
            keyword in path
            for keyword in CONTACT_PAGE_KEYWORDS
        ):
            if full_url not in pages and full_url != website_url:
                pages.append(full_url)

    return pages[:5]


async def discover_social_profiles(
    website_url: str,
) -> dict:

    all_urls = []

    async with AsyncWebCrawler() as crawler:

        homepage = await crawler.arun(url=website_url)

        if not homepage.success:
            raise RuntimeError(
                f"Homepage crawling failed: {homepage.error_message}"
            )

        all_urls.extend(collect_urls(homepage))

        relevant_pages = find_relevant_pages(
            all_urls,
            website_url,
        )

        for page_url in relevant_pages:
            try:
                result = await crawler.arun(url=page_url)

                if result.success:
                    all_urls.extend(collect_urls(result))

            except Exception:
                continue

    social_profiles = extract_social_profiles(
        all_urls,
        website_url,
    )

    return {
        "website": website_url,
        "social_profiles": social_profiles,
    }
