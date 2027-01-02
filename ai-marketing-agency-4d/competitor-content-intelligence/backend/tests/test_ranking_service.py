
from datetime import datetime, timedelta, timezone

from app.schemas.social_post import PostMetrics, SocialPost
from app.services.ranking.ranking_service import rank_posts


NOW = datetime.now(timezone.utc)


def make_post(
    post_id: str,
    likes: int | None,
    comments: int | None,
    shares: int | None,
    days_ago: int = 1,
    account: str = "MoneyBiz",
) -> SocialPost:
    return SocialPost(
        platform="instagram",
        account_name=account,
        post_id=post_id,
        post_url=f"https://www.instagram.com/p/{post_id}/",
        published_at=NOW - timedelta(days=days_ago),
        metrics=PostMetrics(
            likes=likes,
            comments=comments,
            shares=shares,
        ),
    )


def test_returns_top_10_posts():
    posts = [
        make_post(str(i), i * 100, i * 10, i * 5)
        for i in range(1, 16)
    ]

    result = rank_posts(posts, limit=10, days=30, now=NOW)

    assert len(result) == 10
    assert all(post.performance_score is not None for post in result)


def test_excludes_posts_older_than_30_days():
    posts = [
        make_post("recent", 100, 20, 10, days_ago=5),
        make_post("old", 10000, 500, 200, days_ago=45),
    ]

    result = rank_posts(posts, days=30, now=NOW)

    assert len(result) == 1
    assert result[0].post_id == "recent"


def test_ranks_accounts_separately():
    posts = [
        make_post("a1", 100, 10, 5, account="AccountA"),
        make_post("a2", 200, 20, 10, account="AccountA"),
        make_post("b1", 50, 5, 2, account="AccountB"),
    ]

    result = rank_posts(posts, limit=1, now=NOW)

    assert len(result) == 2
    assert {post.account_name for post in result} == {
        "AccountA",
        "AccountB",
    }


def test_missing_metrics_do_not_crash():
    posts = [
        make_post("a", 100, None, None),
        make_post("b", None, 20, None),
        make_post("c", None, None, None),
    ]

    result = rank_posts(posts, now=NOW)

    assert len(result) == 3
    assert all(post.performance_score is not None for post in result)


def test_excludes_posts_without_publication_date():
    post = SocialPost(
        platform="instagram",
        post_url="https://www.instagram.com/p/example/",
    )

    result = rank_posts([post], now=NOW)

    assert result == []
