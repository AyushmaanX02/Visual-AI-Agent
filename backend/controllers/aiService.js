const fs = require("fs");
const path = require("path");

/**
 * Analyzes a screenshot and returns a short description + confidence.
 * Swap the implementation inside callVisionModel() for OpenAI GPT-4 Vision
 * or Gemini Vision — this file isolates that provider choice
 * from the rest of the app (FR-16, FR-17).
 */
async function analyzeScreenshot(screenshotPath, context = {}) {
  if (!screenshotPath) {
    return { summary: null, confidence: null };
  }

  const provider = (process.env.AI_PROVIDER || "openai").toLowerCase();

  try {
    const result = await callVisionModel(provider, screenshotPath, context);
    return result;
  } catch (err) {
    console.error("AI analysis failed:", err.message);
    return { summary: null, confidence: null };
  }
}

async function getImageBase64(screenshotPath) {
  if (screenshotPath.startsWith("http://") || screenshotPath.startsWith("https://")) {
    const res = await fetch(screenshotPath);
    if (!res.ok) throw new Error(`Failed to fetch image from remote URL: ${res.statusText}`);
    const buffer = await res.arrayBuffer();
    return Buffer.from(buffer).toString("base64");
  }

  const absPath = path.isAbsolute(screenshotPath)
    ? screenshotPath
    : path.join(__dirname, "..", screenshotPath.replace(/^\//, ""));

  if (!fs.existsSync(absPath)) {
    throw new Error(`Screenshot file not found for AI analysis: ${absPath}`);
  }

  return fs.readFileSync(absPath).toString("base64");
}

async function callVisionModel(provider, screenshotPath, context) {
  const imageBase64 = await getImageBase64(screenshotPath);

  if (provider === "openai") {
    return callOpenAI(imageBase64, context);
  }
  if (provider === "gemini") {
    return callGemini(imageBase64, context);
  }
  throw new Error(`Unknown AI_PROVIDER: ${provider}`);
}

async function callOpenAI(imageBase64, context) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY not set");

  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Describe in one short sentence what the user is doing in this browser screenshot. URL: ${context.url || "unknown"}. Respond ONLY as JSON: {"summary": "...", "confidence": 0-100}`,
            },
            {
              type: "image_url",
              image_url: { url: `data:image/png;base64,${imageBase64}` },
            },
          ],
        },
      ],
      max_tokens: 200,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(`OpenAI API error (${response.status}): ${data.error?.message || JSON.stringify(data)}`);
  }

  const text = data?.choices?.[0]?.message?.content || "{}";
  const clean = text.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(clean);

  return {
    summary: parsed.summary || null,
    confidence: parsed.confidence ?? null,
  };
}

async function callGemini(imageBase64, context) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY not set");

  const modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Describe in one short sentence what the user is doing in this browser screenshot. URL: ${context.url || "unknown"}. Respond ONLY as JSON: {"summary": "...", "confidence": 0-100}`,
              },
              {
                inline_data: {
                  mime_type: "image/png",
                  data: imageBase64,
                },
              },
            ],
          },
        ],
      }),
    }
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(`Gemini API error (${response.status}): ${data.error?.message || JSON.stringify(data)}`);
  }

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  const clean = text.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(clean);

  return {
    summary: parsed.summary || null,
    confidence: parsed.confidence ?? null,
  };
}

module.exports = { analyzeScreenshot };
