from app.services.collectors.instagram_collector import (
    collect_instagram_posts,
)

PROFILE_URL = "https://www.instagram.com/tones_fashion/"


posts = collect_instagram_posts(
    profile_url=PROFILE_URL,
    days=120,
    limit=10,
    max_posts_to_scan=100,
    include_comments=True,
)

print(f"\nRetrieved posts: {len(posts)}")

for index, post in enumerate(posts, start=1):
    print(f"\n{'=' * 50}")
    print(f"Rank: {index}")
    print(f"Account: {post.account_name}")
    print(f"Post ID: {post.post_id}")
    print(f"Type: {post.media_type}")
    print(f"URL: {post.post_url}")
    print(f"Published: {post.published_at}")
    print(f"Caption: {post.caption}")
    print(f"Hashtags: {post.hashtags}")
    print(f"Likes: {post.metrics.likes}")
    print(f"Comments: {post.metrics.comments}")
    print(f"Views: {post.metrics.views}")
    print(f"Shares: {post.metrics.shares}")
    print(f"Performance score: {post.performance_score}")
    print(f"Media items: {len(post.media_items)}")
    print(f"Comment details: {len(post.comments_details)}")
    
for media in post.media_items:
    if media.media_type == "video":
        print("VIDEO URL:", media.media_url)
        print("THUMBNAIL:", media.thumbnail_url)