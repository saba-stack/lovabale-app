from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Article, ArticleMetric
from app.schemas import MetricsResponse, MetricsTrack
from app.services import calculate_article_score

router = APIRouter(prefix="/metrics", tags=["metrics"])


@router.post("/track/{article_id}", response_model=MetricsResponse, status_code=status.HTTP_200_OK)
def track_metrics(
    article_id: int,
    payload: MetricsTrack,
    db: Session = Depends(get_db),
) -> MetricsResponse:
    article = db.get(Article, article_id)
    if article is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found.")

    metrics = db.query(ArticleMetric).filter(ArticleMetric.article_id == article_id).first()
    if metrics is None:
        metrics = ArticleMetric(article_id=article_id, views=0, ctr=0.0, revenue=0.0, score=0.0)
        db.add(metrics)
        db.flush()

    metrics.views = max(0, metrics.views + payload.views_delta)
    metrics.revenue = max(0.0, metrics.revenue + payload.revenue_delta)
    if payload.ctr is not None:
        metrics.ctr = payload.ctr

    metrics.score = calculate_article_score(metrics.ctr, metrics.views, metrics.revenue)
    db.add(metrics)
    db.commit()
    db.refresh(metrics)

    return MetricsResponse(
        article_id=metrics.article_id,
        views=metrics.views,
        ctr=metrics.ctr,
        revenue=metrics.revenue,
        score=metrics.score,
        updated_at=metrics.updated_at,
    )
