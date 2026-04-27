from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.config import settings
from app.database import Base, engine
from app.routers import articles, homepage, metrics, moderation, sites, subscribers


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title=settings.app_name, lifespan=lifespan)


@app.get("/health", tags=["health"])
def healthcheck() -> dict[str, str]:
    return {"status": "ok"}


app.include_router(sites.router)
app.include_router(articles.router)
app.include_router(metrics.router)
app.include_router(subscribers.router)
app.include_router(homepage.router)
app.include_router(moderation.router)
