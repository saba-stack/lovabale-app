const express = require("express");
const { analyzeEmailPerformance } = require("./analyzer");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/analyze", (req, res) => {
  const payload = req.body;
  const data = Array.isArray(payload) ? payload : payload?.data;

  if (!Array.isArray(data)) {
    return res.status(400).json({
      error:
        "Invalid payload. Send an array of rows or { data: [...] } in JSON format."
    });
  }

  try {
    const result = analyzeEmailPerformance(data);
    return res.json(result);
  } catch (error) {
    return res.status(400).json({
      error: error.message
    });
  }
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Email Performance API running on port ${port}`);
  });
}

module.exports = { app };
