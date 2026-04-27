from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import desc
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Article, ArticleMetric
from app.schemas import ArticleRead
from app.services import article_to_read

router = APIRouter(prefix="/homepage", tags=["homepage"])


@router.get("/{site_id}", response_model=list[ArticleRead], status_code=status.HTTP_200_OK)
def get_homepage_articles(
    site_id: int,
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
) -> list[ArticleRead]:
    articles = (
        db.query(Article)
        .options(joinedload(Article.metrics))
        .outerjoin(ArticleMetric, ArticleMetric.article_id == Article.id)
        .filter(Article.site_id == site_id, Article.status == "published")
        .order_by(desc(ArticleMetric.score), desc(Article.published_at), desc(Article.id))
        .limit(limit)
        .all()
    )
    return [article_to_read(article) for article in articles]
