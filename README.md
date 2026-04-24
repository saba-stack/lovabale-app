# Email Performance AI Backend

Node.js + Express API that accepts CSV-like data in JSON format and returns
structured email performance insights.

## Run locally

```bash
npm install
npm start
```

Server runs on `http://localhost:3000` by default.

## Endpoint

### `POST /analyze`

Accepts JSON body:

```json
{
  "data": [
    {
      "month": "January",
      "revenue": 12000,
      "open_rate": 31.2,
      "ctr": 3.4
    },
    {
      "month": "February",
      "revenue": 9000,
      "open_rate": 29.8,
      "ctr": 2.7
    }
  ]
}
```

Supported key variants from CSV headers include:
- `month`, `Month`
- `revenue`, `Revenue`
- `open_rate`, `openRate`, `Open Rate`
- `ctr`, `CTR`, `click_through_rate`

Returns:

```json
{
  "best_month": "January",
  "worst_month": "February",
  "insights": [
    "Best month by revenue: January ($12,000.00).",
    "Worst month by CTR: February (2.70%).",
    "Open rate trend: decreasing from 31.20% to 29.80% (change: -1.40 pts).",
    "CTR trend: decreasing from 3.40% to 2.70% (change: -0.70 pts).",
    "Average open rate: 30.50%.",
    "Average CTR: 3.05%."
  ]
}
```
