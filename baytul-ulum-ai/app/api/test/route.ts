import { generateText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";

function getApiKeys(): string[] {
  const keys: string[] = [];
  const primary = process.env.OPENROUTER_API_KEY;
  const secondary = process.env.OPENROUTER_API_KEY_2;
  if (primary) keys.push(primary);
  if (secondary) keys.push(secondary);
  return keys;
}

function createOpenRouterProvider(apiKey: string) {
  return createOpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey,
    name: "openrouter",
    headers: {
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "Baytul' Ulum AI",
    },
  });
}

export async function POST() {
  const startTime = Date.now();
  console.log("[Test API] Starting OpenRouter connection test...");

  const apiKeys = getApiKeys();
  if (apiKeys.length === 0) {
    console.error("[Test API] No API keys found!");
    return Response.json({ ok: false, error: "No API key configured" });
  }

  console.log(`[Test API] ${apiKeys.length} API key(s) loaded`);
  let lastError = "";

  for (let keyIdx = 0; keyIdx < apiKeys.length; keyIdx++) {
    const apiKey = apiKeys[keyIdx];
    console.log(`[Test API] Trying key ${keyIdx + 1}/${apiKeys.length}: ${apiKey.slice(0, 15)}...`);

    try {
      const openrouter = createOpenRouterProvider(apiKey);

      const { text, usage } = await generateText({
        model: openrouter("google/gemini-2.5-flash"),
        prompt: "Say hello in Arabic, one word only",
        maxTokens: 50,
      });

      const elapsed = Date.now() - startTime;
      console.log(`[Test API] SUCCESS (key ${keyIdx + 1}):`, text, `(${elapsed}ms)`);

      return Response.json({
        ok: true,
        model: "google/gemini-2.5-flash",
        content: text,
        usage,
        elapsed,
        keyUsed: keyIdx + 1,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[Test API] Key ${keyIdx + 1} FAILED:`, message);
      lastError = `Key ${keyIdx + 1}: ${message}`;
    }
  }

  const elapsed = Date.now() - startTime;
  console.error(`[Test API] ALL KEYS FAILED (${elapsed}ms)`);
  return Response.json({ ok: false, error: "All API keys failed", detail: lastError, elapsed });
}
