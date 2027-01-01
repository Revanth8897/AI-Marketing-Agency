from app.services.collectors.instagram_collector import (
    collect_instagram_posts,
)


def main():
    profile_url = "https://www.instagram.com/tones_fashion/"

    posts = collect_instagram_posts(
        profile_url=profile_url,
        days=90,
        max_posts_to_scan=100,
    )

    print(f"\nCollected posts: {len(posts)}")

    for post in posts[:5]:
        print("\n-----------------------------")
        print("Platform:", post.platform)
        print("Post URL:", post.post_url)
        print("Caption:", post.caption)
        print("Hashtags:", post.hashtags)
        print("Published:", post.published_at)
        print("Media type:", post.media_type)
        print("Views:", post.metrics.views)
        print("Likes:", post.metrics.likes)
        print("Comments:", post.metrics.comments)
        print("Video URL available:", bool(post.media_download_url))


if __name__ == "__main__":
    main()