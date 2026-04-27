from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Site, Subscriber
from app.schemas import SubscriberCreate, SubscriberRead

router = APIRouter(prefix="/subscribers", tags=["subscribers"])


@router.post("", response_model=SubscriberRead, status_code=status.HTTP_201_CREATED)
def create_subscriber(payload: SubscriberCreate, db: Session = Depends(get_db)) -> Subscriber:
    site = db.get(Site, payload.site_id)
    if site is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Site not found.")

    normalized_email = payload.email.lower()
    existing = (
        db.query(Subscriber)
        .filter(Subscriber.site_id == payload.site_id)
        .filter(func.lower(Subscriber.email) == normalized_email)
        .first()
    )
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Subscriber already exists for this site.",
        )

    subscriber = Subscriber(site_id=payload.site_id, email=normalized_email)
    db.add(subscriber)
    db.commit()
    db.refresh(subscriber)
    return subscriber


@router.get("", response_model=list[SubscriberRead])
def list_subscribers(
    site_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[Subscriber]:
    query = db.query(Subscriber).order_by(Subscriber.created_at.desc())
    if site_id is not None:
        query = query.filter(Subscriber.site_id == site_id)
    return query.all()
