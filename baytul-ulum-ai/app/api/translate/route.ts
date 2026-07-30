import { generateText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { TRANSLATION_PROMPTS } from "@/lib/prompts";

export const maxDuration = 90;

const MODELS = [
  "google/gemini-2.5-flash",
  "google/gemini-2.0-flash-001",
  "google/gemini-2.0-flash",
];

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

export async function POST(req: Request) {
  const startTime = Date.now();
  console.log("[Translate API] Incoming POST request");

  try {
    const { text, language } = await req.json();

    if (!text || !language) {
      return new Response(
        JSON.stringify({ error: "Text and language are required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const systemPrompt = TRANSLATION_PROMPTS[language];
    if (!systemPrompt) {
      return new Response(
        JSON.stringify({ error: "Unsupported language" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const apiKeys = getApiKeys();
    if (apiKeys.length === 0) {
      console.error("[Translate API] NO API KEYS SET!");
      return new Response(
        JSON.stringify({ error: "AI provider not configured." }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    console.log("[Translate API] To:", language, "| Length:", text.length, "| Keys:", apiKeys.length);

    let lastError: string = "";

    for (const modelId of MODELS) {
      for (let keyIdx = 0; keyIdx < apiKeys.length; keyIdx++) {
        const apiKey = apiKeys[keyIdx];
        try {
          console.log(`[Translate API] Model: ${modelId} | Key: ${keyIdx + 1}/${apiKeys.length}`);

          const openrouter = createOpenRouterProvider(apiKey);

          const { text: translated } = await generateText({
            model: openrouter(modelId),
            system: systemPrompt,
            prompt: text,
            maxTokens: 2048,
            temperature: 0.3,
          });

          if (!translated) {
            lastError = `${modelId} (key ${keyIdx + 1}): Empty translation`;
            continue;
          }

          const elapsed = Date.now() - startTime;
          console.log(`[Translate API] Done (${elapsed}ms), length:`, translated.length);
          return Response.json({ translation: translated });
        } catch (err: unknown) {
          const error = err instanceof Error ? err : new Error(String(err));
          console.error(`[Translate API] ${modelId} key ${keyIdx + 1} FAILED:`, error.message);
          lastError = `${modelId} (key ${keyIdx + 1}): ${error.message}`;
        }
      }
    }

    const elapsed = Date.now() - startTime;
    console.error(`[Translate API] ALL MODELS + KEYS FAILED (${elapsed}ms):`, lastError);
    return new Response(
      JSON.stringify({ error: "Translation service unavailable." }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`[Translate API] ERROR:`, errorMessage);
    return new Response(
      JSON.stringify({ error: "Translation failed" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
