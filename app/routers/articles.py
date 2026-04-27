from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Article, ArticleMetric, Site
from app.schemas import ArticleCreate, ArticleRead, ArticleUpdate
from app.services import article_to_read

router = APIRouter(prefix="/articles", tags=["articles"])


@router.post("", response_model=ArticleRead, status_code=status.HTTP_201_CREATED)
def create_article(payload: ArticleCreate, db: Session = Depends(get_db)) -> ArticleRead:
    site = db.get(Site, payload.site_id)
    if site is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Site not found.")

    status_value = "published" if site.auto_publish else "pending_review"
    published_at = datetime.utcnow() if site.auto_publish else None
    article = Article(
        site_id=payload.site_id,
        title=payload.title,
        body=payload.body,
        source_type=payload.source_type,
        source_reference=payload.source_reference,
        ai_ready=payload.ai_ready,
        status=status_value,
        published_at=published_at,
    )
    db.add(article)
    db.flush()

    metrics = ArticleMetric(article_id=article.id, views=0, ctr=0.0, revenue=0.0, score=0.0)
    db.add(metrics)
    db.commit()
    db.refresh(article)
    db.refresh(metrics)
    article.metrics = metrics
    return article_to_read(article)


@router.get("", response_model=list[ArticleRead])
def list_articles(
    site_id: int | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
) -> list[ArticleRead]:
    query = db.query(Article).options(joinedload(Article.metrics)).order_by(Article.created_at.desc())
    if site_id is not None:
        query = query.filter(Article.site_id == site_id)
    if status_filter is not None:
        query = query.filter(Article.status == status_filter)
    return [article_to_read(article) for article in query.all()]


@router.get("/{article_id}", response_model=ArticleRead)
def get_article(article_id: int, db: Session = Depends(get_db)) -> ArticleRead:
    article = (
        db.query(Article)
        .options(joinedload(Article.metrics))
        .filter(Article.id == article_id)
        .first()
    )
    if article is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found.")
    return article_to_read(article)


@router.put("/{article_id}", response_model=ArticleRead)
def update_article(article_id: int, payload: ArticleUpdate, db: Session = Depends(get_db)) -> ArticleRead:
    article = (
        db.query(Article)
        .options(joinedload(Article.metrics))
        .filter(Article.id == article_id)
        .first()
    )
    if article is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found.")

    updates = payload.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(article, key, value)

    db.add(article)
    db.commit()
    db.refresh(article)
    return article_to_read(article)


@router.delete("/{article_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_article(article_id: int, db: Session = Depends(get_db)) -> None:
    article = db.get(Article, article_id)
    if article is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found.")
    db.delete(article)
    db.commit()
    return None
