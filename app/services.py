def calculate_article_score(ctr: float, views: int, revenue: float) -> float:
    """
    Required score formula:
    score = (ctr * 0.4) + (views * 0.2) + (revenue * 0.4)
    """
    return (ctr * 0.4) + (views * 0.2) + (revenue * 0.4)


def article_to_read(article):
    metrics = article.metrics
    if metrics is None:
        views = 0
        ctr = 0.0
        revenue = 0.0
        score = 0.0
    else:
        views = metrics.views
        ctr = metrics.ctr
        revenue = metrics.revenue
        score = metrics.score

    from app.schemas import ArticleRead

    return ArticleRead(
        id=article.id,
        site_id=article.site_id,
        title=article.title,
        body=article.body,
        source_type=article.source_type,
        source_reference=article.source_reference,
        ai_ready=article.ai_ready,
        status=article.status,
        published_at=article.published_at,
        views=views,
        ctr=ctr,
        revenue=revenue,
        score=score,
        in_review_queue=article.status == "pending_review",
        created_at=article.created_at,
        updated_at=article.updated_at,
    )
