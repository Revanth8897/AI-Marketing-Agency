
import asyncio
import json
import re
from urllib.parse import urljoin, urlparse

from crawl4ai import AsyncWebCrawler


# --------------------------------------------------
# 1. SOCIAL MEDIA PLATFORMS
# --------------------------------------------------

SOCIAL_PLATFORMS = {
    "instagram": ["instagram.com"],
    "facebook": ["facebook.com"],
    "linkedin": ["linkedin.com"],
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

EMAIL_PATTERN = re.compile(
    r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
)


# --------------------------------------------------
# 2. DOMAIN EXTRACTION
# --------------------------------------------------

def get_domain(url):
    return urlparse(url).netloc.lower().removeprefix("www.")


# --------------------------------------------------
# 3. COLLECT URLS FROM CRAWLED WEBSITE
# --------------------------------------------------

def collect_urls(result):
    urls = []

    links = result.links or {}

    # Extract Crawl4AI discovered links
    for group in ["internal", "external"]:
        for item in links.get(group, []):
            if isinstance(item, dict):
                href = item.get("href")

                if href:
                    urls.append(href)

    # Extract URLs directly from HTML
    html = result.html or ""

    html_urls = re.findall(
        r"""href\s*=\s*["']([^"']+)["']""",
        html,
        re.IGNORECASE,
    )

    urls.extend(html_urls)

    return list(dict.fromkeys(urls))


# --------------------------------------------------
# 4. EXTRACT SOCIAL MEDIA PROFILES
# --------------------------------------------------

def extract_social_profiles(urls, base_url):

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

                # Ignore generic sharing/login links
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

    # Return first discovered profile for each platform
    return {
        platform: urls[0] if urls else None
        for platform, urls in profiles.items()
    }


# --------------------------------------------------
# 5. EXTRACT EMAIL ADDRESSES
# --------------------------------------------------

def extract_emails(text, html):

    emails = set()

    # Extract emails from visible text
    emails.update(
        EMAIL_PATTERN.findall(text or "")
    )

    # Extract emails from mailto links
    mailto_links = re.findall(
        r"""mailto:([^"'?\s]+)""",
        html or "",
        re.IGNORECASE,
    )

    emails.update(mailto_links)

    # Normalize and remove duplicates
    cleaned_emails = {
        email.strip().lower()
        for email in emails
        if EMAIL_PATTERN.fullmatch(email.strip())
    }

    return sorted(cleaned_emails)


# --------------------------------------------------
# 6. FIND RELEVANT INTERNAL PAGES
# --------------------------------------------------

def find_relevant_pages(urls, website_url):

    website_domain = get_domain(website_url)

    pages = []

    for url in urls:

        full_url = urljoin(website_url, url)

        parsed = urlparse(full_url)

        if parsed.scheme not in ["http", "https"]:
            continue

        # Only crawl pages belonging to the same website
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


# --------------------------------------------------
# 7. MAIN CRAWLING FUNCTION
# --------------------------------------------------

async def main():

    website_url = "https://www.tonesfashion.com/"

    all_urls = []
    all_text = []
    all_html = []
    crawled_pages = []

    async with AsyncWebCrawler() as crawler:

        # ------------------------------------------
        # STEP 1: CRAWL HOMEPAGE
        # ------------------------------------------

        print("\nCrawling homepage...\n")

        homepage = await crawler.arun(
            url=website_url
        )

        if not homepage.success:

            print("HOMEPAGE CRAWLING FAILED")
            print(homepage.error_message)

            return

        all_urls.extend(
            collect_urls(homepage)
        )

        all_text.append(
            homepage.markdown or ""
        )

        all_html.append(
            homepage.html or ""
        )

        crawled_pages.append(website_url)

        # ------------------------------------------
        # STEP 2: FIND RELEVANT INTERNAL PAGES
        # ------------------------------------------

        relevant_pages = find_relevant_pages(
            all_urls,
            website_url,
        )

        print("Discovered relevant pages:")

        for page in relevant_pages:
            print(page)

        # ------------------------------------------
        # STEP 3: CRAWL ADDITIONAL PAGES
        # ------------------------------------------

        for page_url in relevant_pages:

            print(f"\nCrawling: {page_url}")

            try:

                result = await crawler.arun(
                    url=page_url
                )

                if result.success:

                    all_urls.extend(
                        collect_urls(result)
                    )

                    all_text.append(
                        result.markdown or ""
                    )

                    all_html.append(
                        result.html or ""
                    )

                    crawled_pages.append(page_url)

                else:
                    print(
                        f"Page crawling failed: {result.error_message}"
                    )

            except Exception as error:

                print(
                    f"Could not crawl {page_url}: {error}"
                )

    # --------------------------------------------------
    # 8. EXTRACT FINAL INFORMATION
    # --------------------------------------------------

    combined_text = "\n".join(all_text)

    combined_html = "\n".join(all_html)

    social_profiles = extract_social_profiles(
        all_urls,
        website_url,
    )

    emails = extract_emails(
        combined_text,
        combined_html,
    )

    # --------------------------------------------------
    # 9. FINAL OUTPUT
    # --------------------------------------------------

    output = {
        "website": website_url,

        "social_profiles": social_profiles,

        "emails": emails,

        "crawled_pages": crawled_pages,
    }

    print("\n===================================")
    print(" COMPANY DISCOVERY RESULT")
    print("===================================\n")

    print(
        json.dumps(
            output,
            indent=4,
            ensure_ascii=False,
        )
    )


# --------------------------------------------------
# 10. EXECUTION
# --------------------------------------------------

if __name__ == "__main__":
    asyncio.run(main())
