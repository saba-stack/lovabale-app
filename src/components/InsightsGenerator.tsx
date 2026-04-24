import { ChangeEvent, useMemo, useState } from "react";
import { generateInsightsFromCsv } from "../lib/analyzeApi";

interface InsightsGeneratorProps {
  apiBaseUrl?: string;
}

function getInsightsList(insights: unknown): string[] {
  if (Array.isArray(insights)) {
    return insights
      .map((item) => String(item).trim())
      .filter((item) => item.length > 0);
  }

  if (typeof insights === "string") {
    const trimmed = insights.trim();
    return trimmed ? [trimmed] : [];
  }

  return [];
}

export function InsightsGenerator({ apiBaseUrl }: InsightsGeneratorProps) {
  const [csvData, setCsvData] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [insights, setInsights] = useState<string[]>([]);

  const canGenerate = useMemo(
    () => !isLoading && csvData.trim().length > 0,
    [isLoading, csvData],
  );

  const handleCsvChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setCsvData(event.target.value);
  };

  const handleGenerateInsights = async () => {
    if (!canGenerate) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await generateInsightsFromCsv(csvData, {
        baseUrl: apiBaseUrl,
      });

      setInsights(getInsightsList(result.insights));
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Failed to generate insights.";
      setError(message);
      setInsights([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section>
      <h2>Generate Insights</h2>

      <label htmlFor="csv-input">CSV Data</label>
      <textarea
        id="csv-input"
        value={csvData}
        onChange={handleCsvChange}
        rows={10}
        placeholder="Paste CSV data here..."
      />

      <button type="button" onClick={handleGenerateInsights} disabled={!canGenerate}>
        {isLoading ? "Generating..." : "Generate Insights"}
      </button>

      {error ? <p role="alert">{error}</p> : null}

      {insights.length > 0 ? (
        <ul>
          {insights.map((insight) => (
            <li key={insight}>{insight}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
