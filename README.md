# lovabale-app

## Frontend -> Backend integration for "Generate Insights"

This repository now includes a frontend integration scaffold for Lovable-style React apps:

- `src/lib/analyzeApi.ts` - sends CSV data to `POST /analyze`
- `src/components/InsightsGenerator.tsx` - UI example that:
  - captures CSV input
  - calls `/analyze` when user clicks **Generate Insights**
  - renders the returned `insights`

### Expected backend response shape

`/analyze` should return JSON like:

```json
{
  "insights": [
    "Insight 1",
    "Insight 2"
  ]
}
```

`insights` may also be a single string.

### Usage example

Import and render:

```tsx
import { InsightsGenerator } from "./components/InsightsGenerator";

export default function App() {
  return <InsightsGenerator apiBaseUrl={import.meta.env.VITE_API_BASE_URL} />;
}
```
