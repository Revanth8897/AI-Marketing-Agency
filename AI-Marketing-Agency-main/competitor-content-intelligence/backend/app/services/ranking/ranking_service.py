
from collections import defaultdict
from datetime import datetime, timedelta, timezone

from app.schemas.social_post import SocialPost


# Engagement metrics receive more weight than exposure metrics.
METRIC_WEIGHTS = {
    "likes": 1.0,
    "comments": 2.0,
    "shares": 3.0,
    "views": 0.5,
    "reach": 0.5,
}


def _percentile_scores(values: dict[str, int]) -> dict[str, float]:
    """
    Calculate percentile scores for one metric.
    Tied values receive the same average rank.
    """
    if not values:
        return {}

    sorted_items = sorted(values.items(), key=lambda item: item[1])
    count = len(sorted_items)

    if count == 1:
        return {sorted_items[0][0]: 0.5}

    scores = {}
    index = 0

    while index < count:
        end = index

        while (
            end + 1 < count
            and sorted_items[end + 1][1] == sorted_items[index][1]
        ):
            end += 1

        average_rank = (index + end) / 2
        percentile = average_rank / (count - 1)

        for position in range(index, end + 1):
            post_id = sorted_items[position][0]
            scores[post_id] = percentile

        index = end + 1

    return scores


def _calculate_performance_scores(
    posts: list[SocialPost],
) -> dict[int, float]:
    """
    Calculate comparable scores using available metric percentiles.

    Missing metrics are excluded, not treated as zero.
    """
    metric_scores = {}

    for metric_name in METRIC_WEIGHTS:
        values = {}

        for index, post in enumerate(posts):
            value = getattr(post.metrics, metric_name)

            if value is not None and value >= 0:
                values[str(index)] = value

        metric_scores[metric_name] = _percentile_scores(values)

    performance_scores = {}

    for index, post in enumerate(posts):
        weighted_total = 0.0
        available_weight = 0.0

        for metric_name, weight in METRIC_WEIGHTS.items():
            percentile = metric_scores[metric_name].get(str(index))

            if percentile is None:
                continue

            weighted_total += percentile * weight
            available_weight += weight

        score = (
            weighted_total / available_weight * 100
            if available_weight > 0
            else 0.0
        )

        performance_scores[index] = round(score, 2)

    return performance_scores


def _rank_one_account(
    posts: list[SocialPost],
    limit: int,
    days: int,
    now: datetime,
) -> list[SocialPost]:
    cutoff = now - timedelta(days=days)

    eligible_posts = []

    for post in posts:
        published_at = post.published_at

        # Unknown publication dates cannot be verified as recent.
        if published_at is None:
            continue

        if published_at.tzinfo is None:
            published_at = published_at.replace(tzinfo=timezone.utc)

        if published_at < cutoff or published_at > now:
            continue

        eligible_posts.append(post)

    scores = _calculate_performance_scores(eligible_posts)

    ranked_posts = [
        post.model_copy(
            update={"performance_score": scores[index]}
        )
        for index, post in enumerate(eligible_posts)
    ]

    ranked_posts.sort(
        key=lambda post: (
            post.performance_score or 0.0,
            post.published_at or datetime.min.replace(tzinfo=timezone.utc),
        ),
        reverse=True,
    )

    return ranked_posts[:limit]


def rank_posts(
    posts: list[SocialPost],
    limit: int = 10,
    days: int = 30,
    now: datetime | None = None,
) -> list[SocialPost]:
    """
    Return the top posts per platform and account.

    Posts from different accounts or platforms are ranked separately.
    """
    if limit <= 0:
        raise ValueError("limit must be greater than zero.")

    if days <= 0:
        raise ValueError("days must be greater than zero.")

    current_time = now or datetime.now(timezone.utc)

    if current_time.tzinfo is None:
        current_time = current_time.replace(tzinfo=timezone.utc)

    grouped_posts = defaultdict(list)

    for post in posts:
        account_key = (
            post.platform,
            post.account_name or "",
        )
        grouped_posts[account_key].append(post)

    results = []

    for account_key in sorted(grouped_posts):
        results.extend(
            _rank_one_account(
                posts=grouped_posts[account_key],
                limit=limit,
                days=days,
                now=current_time,
            )
        )

    return results
