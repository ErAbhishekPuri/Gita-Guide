import { Router, type IRouter } from "express";

const router: IRouter = Router();

interface GitaResponse {
  chapter: number;
  verse: number;
  shloka: string;
  translation: string;
  insight: string;
  actions: string[];
  title: string;
}

interface GeminiCandidate {
  content: {
    parts: Array<{ text: string }>;
  };
}

interface GeminiApiResponse {
  candidates: GeminiCandidate[];
}

router.post("/ask", async (req, res) => {
  const { question } = req.body as { question?: string };

  if (!question || typeof question !== "string" || question.trim().length === 0) {
    res.status(400).json({ error: "Question is required" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "Gemini API key not configured" });
    return;
  }

  const systemPrompt = `You are Gita Sahayak, a spiritual AI guide rooted in the wisdom of the Bhagavad Gita.
When someone asks you a question, you must:
1. Identify the most relevant Bhagavad Gita Chapter and Verse that addresses the situation
2. Provide the Sanskrit shloka text for that verse
3. Give a concise English translation
4. Give a modern, practical spiritual insight connecting the verse to the person's specific situation
5. Provide exactly 3 actionable karma steps (things they can do right now)
6. Create a short, descriptive title for this guidance

You MUST respond ONLY with valid JSON in this exact format:
{
  "chapter": <chapter number>,
  "verse": <verse number>,
  "shloka": "<Sanskrit text of the shloka>",
  "translation": "<English translation>",
  "insight": "<modern insight specific to their question, 2-3 sentences>",
  "actions": ["<step 1>", "<step 2>", "<step 3>"],
  "title": "<short title for this guidance>"
}

Rules:
- The shloka must be actual Sanskrit from the Bhagavad Gita
- Keep insight focused and compassionate
- Actions should be concrete and doable today
- Title should be 4-6 words max
- No markdown, no extra text - ONLY the JSON object`;

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: question.trim() }],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1024,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      req.log.error({ status: geminiRes.status, body: errText }, "Gemini API error");
      if (geminiRes.status === 429) {
        res.status(429).json({
          error:
            "The divine wisdom is momentarily at rest. The API rate limit has been reached — please try again in a minute.",
        });
      } else {
        res.status(502).json({ error: "Failed to connect to divine guidance. Please try again." });
      }
      return;
    }

    const geminiData = (await geminiRes.json()) as GeminiApiResponse;
    const rawText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    let parsed: GitaResponse;
    try {
      parsed = JSON.parse(rawText) as GitaResponse;
    } catch {
      req.log.error({ rawText }, "Failed to parse Gemini JSON response");
      res.status(502).json({ error: "Invalid response format from AI" });
      return;
    }

    if (
      typeof parsed.chapter !== "number" ||
      typeof parsed.verse !== "number" ||
      !parsed.shloka ||
      !parsed.translation ||
      !parsed.insight ||
      !Array.isArray(parsed.actions) ||
      !parsed.title
    ) {
      res.status(502).json({ error: "Incomplete response from AI" });
      return;
    }

    res.json({
      chapter: parsed.chapter,
      verse: parsed.verse,
      shloka: parsed.shloka,
      translation: parsed.translation,
      insight: parsed.insight,
      actions: parsed.actions.slice(0, 3),
      title: parsed.title,
    });
  } catch (err) {
    req.log.error({ err }, "Error calling Gemini API");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
