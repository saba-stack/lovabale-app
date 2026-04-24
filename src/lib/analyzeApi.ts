export type AnalyzeInsights = string | string[];

export interface AnalyzeResponse {
  insights: AnalyzeInsights;
  [key: string]: unknown;
}

export interface AnalyzeOptions {
  baseUrl?: string;
  signal?: AbortSignal;
}

function normalizeBaseUrl(baseUrl?: string): string {
  if (!baseUrl) {
    return "";
  }

  return baseUrl.replace(/\/+$/, "");
}

export async function generateInsightsFromCsv(
  csvData: string,
  options: AnalyzeOptions = {},
): Promise<AnalyzeResponse> {
  if (!csvData.trim()) {
    throw new Error("CSV data is empty.");
  }

  const baseUrl = normalizeBaseUrl(options.baseUrl);
  const endpoint = `${baseUrl}/analyze`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "text/csv",
    },
    body: csvData,
    signal: options.signal,
  });

  if (!response.ok) {
    const errorBody = await response.text();
    const details = errorBody ? ` ${errorBody}` : "";
    throw new Error(`Analyze request failed (${response.status}).${details}`);
  }

  return (await response.json()) as AnalyzeResponse;
}
