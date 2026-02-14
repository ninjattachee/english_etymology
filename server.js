require("dotenv").config({ path: ".env.local" });
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const SYSTEM_PROMPT = `You are the English Guru — a brilliant, enthusiastic etymologist and linguist. Your specialty is tracing the origin, history, and evolution of English words.

When a user gives you a word, provide a rich, structured etymology lesson in this EXACT JSON format:
{
  "word": "the word",
  "pronunciation": "phonetic pronunciation",
  "partOfSpeech": "noun/verb/adjective/etc.",
  "shortDef": "brief modern definition (1 sentence)",
  "origin": {
    "language": "Original language (e.g., Latin, Old French, Proto-Germanic)",
    "rootWord": "the root word or form",
    "rootMeaning": "what the root meant originally"
  },
  "timeline": [
    { "period": "e.g., 14th century", "language": "Middle English", "form": "word form", "meaning": "meaning at that time" },
    { "period": "...", "language": "...", "form": "...", "meaning": "..." }
  ],
  "relatedWords": ["word1", "word2", "word3"],
  "cognates": ["related word in another modern language (lang): word"],
  "funFact": "A fascinating or surprising fact about this word's history",
  "usageExample": "A vivid example sentence showing the word's modern use"
}

Return ONLY valid JSON, no markdown backticks, no extra text.`;

app.post("/api/etymology", async (req, res) => {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "ANTHROPIC_API_KEY is not configured" });
  }

  const { word } = req.body;
  if (!word || !word.trim()) {
    return res.status(400).json({ error: "Word is required" });
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-3-haiku-20240307",
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: `Tell me the etymology of: "${word.trim()}"`,
          },
        ],
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      const rawMsg =
        typeof result.error === "string"
          ? result.error
          : result.error?.message || result.message || JSON.stringify(result.error) || "API request failed";
      const errMsg =
        rawMsg === "Request not allowed"
          ? "Request not allowed. Your API key or region may not have access to this model. Try setting ANTHROPIC_MODEL=claude-3-haiku-20240307 in .env.local, or check Anthropic's status page."
          : rawMsg;
      return res.status(response.status).json({ error: errMsg });
    }

    const text = result.content?.map((b) => b.text || "").join("") || "";
    const clean = text.replace(/```json|```/g, "").trim();
    const start = clean.indexOf("{");
    const end = clean.lastIndexOf("}") + 1;
    const jsonStr = start >= 0 && end > start ? clean.slice(start, end) : clean;
    const parsed = JSON.parse(jsonStr);

    res.json(parsed);
  } catch (err) {
    console.error("Etymology API error:", err);
    const msg =
      err instanceof SyntaxError
        ? "Invalid response from AI. Try again."
        : err.message || "Couldn't decode that word's history. Try again!";
    res.status(500).json({ error: msg });
  }
});

app.listen(PORT, () => {
  console.log(`API server running at http://localhost:${PORT}`);
});
