from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class SiteBase(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    city_slug: str = Field(min_length=2, max_length=100)
    auto_publish: bool = False


class SiteCreate(SiteBase):
    pass


class SiteRead(SiteBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class ArticleBase(BaseModel):
    title: str = Field(min_length=3, max_length=255)
    body: str = Field(min_length=10)
    source_type: str = Field(default="manual", min_length=2, max_length=50)
    source_reference: str | None = Field(default=None, max_length=255)
    ai_ready: bool = False


class ArticleCreate(ArticleBase):
    site_id: int


class ArticleUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=255)
    body: str | None = Field(default=None, min_length=10)
    source_type: str | None = Field(default=None, min_length=2, max_length=50)
    source_reference: str | None = Field(default=None, max_length=255)
    ai_ready: bool | None = None


class ArticleRead(ArticleBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    site_id: int
    status: str
    published_at: datetime | None
    views: int
    ctr: float
    revenue: float
    score: float
    in_review_queue: bool
    created_at: datetime
    updated_at: datetime


class MetricsTrack(BaseModel):
    views_delta: int = 0
    ctr: float | None = Field(default=None, ge=0.0)
    revenue_delta: float = 0.0


class MetricsResponse(BaseModel):
    article_id: int
    views: int
    ctr: float
    revenue: float
    score: float
    updated_at: datetime


class SubscriberCreate(BaseModel):
    site_id: int
    email: EmailStr


class SubscriberRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    site_id: int
    email: EmailStr
    is_active: bool
    created_at: datetime


class ModerationToggleRequest(BaseModel):
    site_id: int
    auto_publish: bool


class ModerationQueueItem(BaseModel):
    id: int
    site_id: int
    title: str
    status: str
    in_review_queue: bool
    created_at: datetime


class ModerationDecision(BaseModel):
    action: str = Field(pattern="^(approve|reject)$")
