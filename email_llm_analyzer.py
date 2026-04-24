#!/usr/bin/env python3
"""Analyze email performance metrics with OpenAI or Gemini."""

from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.error
import urllib.request
from typing import Any, Dict, List


SYSTEM_PROMPT = (
    "You are an email performance analyst. "
    "Use very short and simple English. "
    "Return valid JSON only, with this exact schema: "
    '{"insights":["","",""],"suggestions":["",""],"anomaly":""}. '
    "Rules: exactly 3 insights, exactly 2 suggestions, exactly 1 anomaly string. "
    "Do not include markdown."
)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description=(
            "Send email performance data to OpenAI or Gemini and generate "
            "3 insights, 2 suggestions, and 1 anomaly."
        )
    )
    parser.add_argument(
        "--provider",
        choices=["openai", "gemini", "auto"],
        default="auto",
        help="LLM provider to use. Default: auto (OpenAI first, Gemini second).",
    )
    parser.add_argument(
        "--model",
        default=None,
        help=(
            "Optional model override. Defaults: gpt-4o-mini for OpenAI, "
            "gemini-1.5-flash for Gemini."
        ),
    )
    parser.add_argument(
        "--file",
        help="Path to JSON file with email performance data.",
    )
    parser.add_argument(
        "--data",
        help='Inline JSON performance data, e.g. \'{"open_rate": 0.35}\'.',
    )
    return parser.parse_args()


def load_performance_data(file_path: str | None, inline_json: str | None) -> Dict[str, Any]:
    if not file_path and not inline_json:
        raise ValueError("Provide --file or --data with email performance data.")

    if file_path:
        with open(file_path, "r", encoding="utf-8") as f:
            return json.load(f)

    return json.loads(inline_json or "{}")


def build_user_prompt(data: Dict[str, Any]) -> str:
    return (
        "Analyze this email performance data and return the required JSON.\n\n"
        f"DATA:\n{json.dumps(data, indent=2)}"
    )


def http_post_json(url: str, payload: Dict[str, Any], headers: Dict[str, str]) -> Dict[str, Any]:
    request = urllib.request.Request(
        url=url,
        data=json.dumps(payload).encode("utf-8"),
        headers={**headers, "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        details = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP error {exc.code}: {details}") from exc
    except urllib.error.URLError as exc:
        raise RuntimeError(f"Network error: {exc}") from exc


def call_openai(data: Dict[str, Any], model: str | None = None) -> str:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("Missing OPENAI_API_KEY.")

    payload = {
        "model": model or "gpt-4o-mini",
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": build_user_prompt(data)},
        ],
        "temperature": 0.2,
    }
    response_json = http_post_json(
        url="https://api.openai.com/v1/chat/completions",
        payload=payload,
        headers={"Authorization": f"Bearer {api_key}"},
    )
    return response_json["choices"][0]["message"]["content"]


def call_gemini(data: Dict[str, Any], model: str | None = None) -> str:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("Missing GEMINI_API_KEY.")

    model_name = model or "gemini-1.5-flash"
    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"{model_name}:generateContent?key={api_key}"
    )
    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": f"{SYSTEM_PROMPT}\n\n{build_user_prompt(data)}",
                    }
                ]
            }
        ],
        "generationConfig": {"temperature": 0.2},
    }
    response_json = http_post_json(url=url, payload=payload, headers={})
    return response_json["candidates"][0]["content"]["parts"][0]["text"]


def extract_json_block(text: str) -> Dict[str, Any]:
    text = text.strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        first = text.find("{")
        last = text.rfind("}")
        if first == -1 or last == -1 or first >= last:
            raise ValueError("LLM response is not valid JSON.")
        return json.loads(text[first : last + 1])


def normalize_output(payload: Dict[str, Any]) -> Dict[str, Any]:
    insights = payload.get("insights", [])
    suggestions = payload.get("suggestions", [])
    anomaly = payload.get("anomaly", "")

    if not isinstance(insights, list):
        insights = []
    if not isinstance(suggestions, list):
        suggestions = []
    if not isinstance(anomaly, str):
        anomaly = str(anomaly)

    # Hard enforce exact 3/2/1 shape.
    insights = [str(item).strip() for item in insights if str(item).strip()][:3]
    suggestions = [str(item).strip() for item in suggestions if str(item).strip()][:2]
    anomaly = anomaly.strip() or "No clear anomaly found."

    while len(insights) < 3:
        insights.append("Not enough data for another insight.")
    while len(suggestions) < 2:
        suggestions.append("Collect more data before making changes.")

    return {
        "insights": insights,
        "suggestions": suggestions,
        "anomaly": anomaly,
    }


def pick_provider(requested: str) -> str:
    if requested in {"openai", "gemini"}:
        return requested

    if os.getenv("OPENAI_API_KEY"):
        return "openai"
    if os.getenv("GEMINI_API_KEY"):
        return "gemini"
    raise RuntimeError("No API key found. Set OPENAI_API_KEY or GEMINI_API_KEY.")


def main() -> int:
    args = parse_args()
    try:
        data = load_performance_data(args.file, args.data)
        provider = pick_provider(args.provider)
        raw = call_openai(data, args.model) if provider == "openai" else call_gemini(data, args.model)
        parsed = extract_json_block(raw)
        result = normalize_output(parsed)
    except Exception as exc:  # noqa: BLE001 - simple CLI error handling
        print(f"Error: {exc}", file=sys.stderr)
        return 1

    print("Insights:")
    for idx, insight in enumerate(result["insights"], start=1):
        print(f"{idx}. {insight}")

    print("\nSuggestions:")
    for idx, suggestion in enumerate(result["suggestions"], start=1):
        print(f"{idx}. {suggestion}")

    print("\nAnomaly:")
    print(f"1. {result['anomaly']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
