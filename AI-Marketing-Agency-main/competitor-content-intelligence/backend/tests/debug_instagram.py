import instaloader

from app.services.collectors.instagram_collector import (
    extract_instagram_username,
)

PROFILE_URL = "https://www.instagram.com/tones_fashion/"

username = extract_instagram_username(PROFILE_URL)

loader = instaloader.Instaloader(quiet=False)

print(f"\nChecking Instagram account: @{username}")

try:
    profile = instaloader.Profile.from_username(
        loader.context,
        username,
    )

    print(f"Username: {profile.username}")
    print(f"Private account: {profile.is_private}")
    print(f"Total posts reported: {profile.mediacount}")

    print("\nChecking latest 10 posts:\n")

    for index, post in enumerate(profile.get_posts()):
        if index >= 10:
            break

        print(f"Post {index + 1}")
        print(f"Date: {post.date_utc}")
        print(f"Shortcode: {post.shortcode}")
        print(f"Type: {post.typename}")
        print(f"Video: {post.is_video}")
        print(f"Likes: {post.likes}")
        print(f"Comments: {post.comments}")
        print("-" * 40)

except Exception as error:
    print(f"\nInstagram debugging failed: {error}")