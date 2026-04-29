# CivicOS Backend

Production-ready Node.js + TypeScript backend for a multi-tenant local news platform.

## Stack

- Node.js + TypeScript
- Express.js
- Prisma ORM
- PostgreSQL

## Locked Schema

The `articles` table is implemented exactly as requested:

- `id` (number, primary key, auto-increment)
- `site` (string)
- `title` (string)
- `category` (string)
- `views` (number)
- `ctr` (float)
- `revenue` (number)
- `score` (float, computed)

`score` formula:

```text
score = (views * ctr) + revenue
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment:

```bash
cp .env .env.local
# then set DATABASE_URL in .env
```

3. Generate Prisma client:

```bash
npm run prisma:generate
```

4. Apply migrations:

```bash
npm run prisma:deploy
```

5. Seed data (3 cities, 20+ articles each):

```bash
npm run db:seed
```

6. Run the API:

```bash
npm run dev
```

## API

### `GET /articles`

Returns articles with optional filtering/sorting.

Query params:

- `site` (city filter, e.g. `Dallas`, `Miami`, `NYC`)
- `category` (optional)
- `sortBy` = `score | views | ctr | revenue`

Examples:

- `/articles?site=Dallas`
- `/articles?site=Miami&sortBy=score`
- `/articles?site=NYC&category=National`

### `POST /articles`

Creates an article and auto-calculates `score`.

Body:

```json
{
  "site": "Dallas",
  "title": "New Development Approved",
  "category": "Real Estate",
  "views": 1200,
  "ctr": 0.12,
  "revenue": 45
}
```

### `PATCH /articles/:id`

Updates any article field.

If `views`, `ctr`, or `revenue` changes, `score` is automatically recalculated.

### `DELETE /articles/:id`

Deletes an article.

## Services

- `ArticleService`
  - `createArticle()`
  - `getArticles()`
  - `updateArticle()`
  - `deleteArticle()`
  - `recalculateScore()`
- `RankingService`
  - `getTopArticlesByCity(site)`
  - `getGlobalTopArticles()`
- helper function
  - `getTopArticles(site)`

## Performance

Indexes included:

- `site`
- `score`

Optimized for fast city filtering and score-based ranking.
