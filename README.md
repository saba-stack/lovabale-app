# Multi-City Local News Backend (FastAPI + PostgreSQL)

Scalable REST backend for a multi-city (multi-tenant) local news platform.

## Implemented Requirements

- Node/FastAPI requirement: **FastAPI chosen**
- PostgreSQL-backed schema
- REST API endpoints
- Multi-tenant city sites
- Article CRUD
- AI ingestion-ready article fields (`source_type`, `source_reference`, `ai_ready`)
- Metrics tracking (`views`, `ctr`, `revenue`)
- Homepage ranking using score formula:
  - `score = (ctr * 0.4) + (views * 0.2) + (revenue * 0.4)`
- Email subscriber capture
- Moderation flow with toggle:
  - `auto_publish = false` -> queue for review (`pending_review`)
  - `auto_publish = true` -> publish immediately (`published`)

## Stack

- Python 3.10+
- FastAPI
- SQLAlchemy 2.x
- PostgreSQL (psycopg3 driver)

## Structure

```text
app/
  config.py
  database.py
  main.py
  models.py
  schemas.py
  services.py
  routers/
    articles.py
    homepage.py
    metrics.py
    moderation.py
    sites.py
    subscribers.py
db/
  schema.sql
  seed.sql
requirements.txt
```

## Run

1) Create DB:

```sql
CREATE DATABASE news_platform;
```

2) Install and activate environment:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

3) Set DB URL (optional; default already points to local postgres):

```bash
export DATABASE_URL="postgresql+psycopg://postgres:postgres@localhost:5432/news_platform"
```

4) Start API:

```bash
uvicorn app.main:app --reload
```

FastAPI docs: `http://127.0.0.1:8000/docs`

## Database Schema + Seed Data

- Schema file: `db/schema.sql`
- Seed file: `db/seed.sql`

Run:

```bash
psql -d news_platform -f db/schema.sql
psql -d news_platform -f db/seed.sql
```

## API Overview

### Sites (multi-tenant city sites)

- `POST /sites` create site
- `GET /sites` list sites
- `GET /sites/{site_id}` get one site

### Articles (CRUD)

- `POST /articles` create article
- `GET /articles?site_id=&status=` list/filter
- `GET /articles/{article_id}` get one
- `PUT /articles/{article_id}` update
- `DELETE /articles/{article_id}` delete

### Metrics tracking

- `POST /metrics/track/{article_id}`
  - payload: `{ "views_delta": int, "ctr": float|null, "revenue_delta": float }`
  - recalculates score per required formula

### Homepage ranking

- `GET /homepage/{site_id}?limit=10`
  - returns top **published** articles ordered by score desc

### Subscribers

- `POST /subscribers` capture subscriber
- `GET /subscribers?site_id=` list subscribers

### Moderation + toggle

- `POST /moderation/settings`
- `GET /moderation/review-queue?site_id=`
- `POST /moderation/review/{article_id}` with `action=approve|reject`

## Notes

- Score is persisted in `article_metrics.score` and recalculated on metrics updates.
- Articles are initialized with metrics rows to simplify tracking/ranking queries.
