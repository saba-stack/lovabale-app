from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Article, Site
from app.schemas import ArticleRead, ModerationDecision, ModerationQueueItem, ModerationToggleRequest
from app.services import article_to_read

router = APIRouter(prefix="/moderation", tags=["moderation"])


@router.post("/settings", status_code=status.HTTP_200_OK)
def set_moderation_settings(payload: ModerationToggleRequest, db: Session = Depends(get_db)) -> dict:
    site = db.get(Site, payload.site_id)
    if site is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Site not found.")
    site.auto_publish = payload.auto_publish
    db.add(site)
    db.commit()
    db.refresh(site)
    return {"site_id": site.id, "auto_publish": site.auto_publish}


@router.get("/review-queue", response_model=list[ModerationQueueItem], status_code=status.HTTP_200_OK)
def get_review_queue(
    site_id: int = Query(...),
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
) -> list[ModerationQueueItem]:
    site = db.get(Site, site_id)
    if site is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Site not found.")

    articles = (
        db.query(Article)
        .filter(Article.site_id == site_id, Article.status == "pending_review")
        .order_by(Article.created_at.asc())
        .limit(limit)
        .all()
    )
    return [
        ModerationQueueItem(
            id=article.id,
            site_id=article.site_id,
            title=article.title,
            status=article.status,
            in_review_queue=True,
            created_at=article.created_at,
        )
        for article in articles
    ]


@router.post("/review/{article_id}", response_model=ArticleRead, status_code=status.HTTP_200_OK)
def review_article(
    article_id: int,
    payload: ModerationDecision,
    db: Session = Depends(get_db),
) -> ArticleRead:
    article = (
        db.query(Article)
        .options(joinedload(Article.metrics))
        .filter(Article.id == article_id)
        .first()
    )
    if article is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found.")

    if payload.action == "approve":
        article.status = "published"
        article.published_at = datetime.utcnow()
    else:
        article.status = "rejected"
        article.published_at = None
    db.add(article)
    db.commit()
    db.refresh(article)
    return article_to_read(article)
