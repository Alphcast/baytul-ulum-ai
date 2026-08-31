import { generateText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";

export const dynamic = "force-dynamic";

export async function POST() {
  const startTime = Date.now();
  console.log("[Test API] Starting AI connection test...");

  // 1. Try Gemini via OpenAI compatible endpoint
  const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (geminiKey) {
    try {
      const googleGemini = createOpenAI({
        baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
        apiKey: geminiKey,
        name: "google-gemini",
      });
      const { text, usage } = await generateText({
        model: googleGemini("gemini-2.5-flash"),
        prompt: "Say 'Marhaban' in Arabic, one word only.",
        maxTokens: 50,
      });

      const elapsed = Date.now() - startTime;
      return Response.json({
        ok: true,
        provider: "Google Gemini",
        model: "gemini-2.5-flash",
        content: text,
        usage,
        elapsed,
      });
    } catch (err: unknown) {
      console.warn("[Test API] Gemini direct test failed:", err);
    }
  }

  // 2. Try OpenRouter
  const openRouterKeys = [
    process.env.OPENROUTER_API_KEY,
    process.env.OPENROUTER_API_KEY_2,
  ].filter((k): k is string => Boolean(k && k.trim()));

  for (const [keyIdx, apiKey] of openRouterKeys.entries()) {
    try {
      const openrouter = createOpenAI({
        baseURL: "https://openrouter.ai/api/v1",
        apiKey,
        name: "openrouter",
        headers: {
          "HTTP-Referer": "https://baytululum.app",
          "X-Title": "Baytul' Ulum AI",
        },
      });

      const { text, usage } = await generateText({
        model: openrouter("google/gemini-2.5-flash"),
        prompt: "Say hello in Arabic, one word only",
        maxTokens: 50,
      });

      const elapsed = Date.now() - startTime;
      return Response.json({
        ok: true,
        provider: `OpenRouter (Key ${keyIdx + 1})`,
        model: "google/gemini-2.5-flash",
        content: text,
        usage,
        elapsed,
        keyUsed: keyIdx + 1,
      });
    } catch (err: unknown) {
      console.warn(`[Test API] OpenRouter key ${keyIdx + 1} test failed:`, err);
    }
  }

  // 3. Try OpenAI
  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey) {
    try {
      const openai = createOpenAI({ apiKey: openaiKey });
      const { text, usage } = await generateText({
        model: openai("gpt-4o-mini"),
        prompt: "Say hello in Arabic, one word only",
        maxTokens: 50,
      });
      const elapsed = Date.now() - startTime;
      return Response.json({
        ok: true,
        provider: "OpenAI",
        model: "gpt-4o-mini",
        content: text,
        usage,
        elapsed,
      });
    } catch (err: unknown) {
      console.warn("[Test API] OpenAI test failed:", err);
    }
  }

  const elapsed = Date.now() - startTime;
  return Response.json({
    ok: false,
    error: "No working AI API key configured",
    elapsed,
  });
}
