# lovabale-app

## LLM email performance analyzer

This repo now includes a simple script to send email performance data to OpenAI or Gemini and get:

- 3 insights
- 2 improvement suggestions
- 1 anomaly detection

Output is short and simple English.

### Setup

Set one API key:

- OpenAI: `export OPENAI_API_KEY="your_key"`
- Gemini: `export GEMINI_API_KEY="your_key"`

### Run

With inline data:

```bash
python3 email_llm_analyzer.py --provider auto --data '{"open_rate":0.41,"click_rate":0.07,"bounce_rate":0.09,"unsubscribe_rate":0.012}'
```

With a JSON file:

```bash
python3 email_llm_analyzer.py --provider openai --file metrics.json
```

`--provider auto` uses OpenAI first if both keys exist, otherwise Gemini.
