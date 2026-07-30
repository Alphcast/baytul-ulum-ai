import { streamText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { SYSTEM_PROMPT } from "@/lib/prompts";

export const maxDuration = 120;
export const dynamic = "force-dynamic";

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
  console.log("[Chat API] ═══════════════════════════════════════");

  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      console.error("[Chat API] Invalid messages payload");
      return new Response(
        JSON.stringify({ error: "Messages array is required." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const apiKeys = getApiKeys();
    if (apiKeys.length === 0) {
      console.error("[Chat API] NO API KEYS SET in environment!");
      return new Response(
        JSON.stringify({ error: "AI provider not configured. Missing OPENROUTER_API_KEY." }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    console.log(`[Chat API] ${apiKeys.length} API key(s) loaded`);
    apiKeys.forEach((k, i) => console.log(`[Chat API] Key ${i + 1}: ${k.slice(0, 15)}...`));
    console.log("[Chat API] Messages count:", messages.length);
    console.log("[Chat API] Last message:", JSON.stringify(messages[messages.length - 1]).slice(0, 120));

    let lastError: string = "";

    for (const modelId of MODELS) {
      for (let keyIdx = 0; keyIdx < apiKeys.length; keyIdx++) {
        const apiKey = apiKeys[keyIdx];
        try {
          console.log(`[Chat API] Model: ${modelId} | Key: ${keyIdx + 1}/${apiKeys.length}`);

          const openrouter = createOpenRouterProvider(apiKey);

          const result = streamText({
            model: openrouter(modelId),
            system: SYSTEM_PROMPT,
            messages,
            maxTokens: 2048,
            temperature: 0.7,
            maxRetries: 0,
            onFinish: ({ text, usage }) => {
              const elapsed = Date.now() - startTime;
              console.log(`[Chat API] Stream DONE — Model: ${modelId}, Key: ${keyIdx + 1}, Chars: ${text.length}, Usage: ${JSON.stringify(usage)}, Time: ${elapsed}ms`);
            },
            onError: ({ error }) => {
              const elapsed = Date.now() - startTime;
              console.error(`[Chat API] Stream onError (${elapsed}ms) — Model: ${modelId}, Key: ${keyIdx + 1}:`, error);
            },
          });

          const elapsed = Date.now() - startTime;
          console.log(`[Chat API] Streaming from ${modelId} with key ${keyIdx + 1} (${elapsed}ms)...`);

          return result.toDataStreamResponse({
            getErrorMessage: (error) => {
              console.error("[Chat API] DataStream error:", error);
              if (process.env.NODE_ENV === "development") {
                return error instanceof Error ? error.message : String(error);
              }
              return "An error occurred while generating the response.";
            },
          });
        } catch (err: unknown) {
          const error = err instanceof Error ? err : new Error(String(err));
          const elapsed = Date.now() - startTime;
          console.error(`[Chat API] ${modelId} key ${keyIdx + 1} FAILED (${elapsed}ms):`, error.message);
          lastError = `${modelId} (key ${keyIdx + 1}): ${error.message}`;
        }
      }
    }

    const elapsed = Date.now() - startTime;
    console.error(`[Chat API] ALL MODELS + KEYS FAILED (${elapsed}ms):`, lastError);
    return new Response(
      JSON.stringify({ error: "All AI models are currently unavailable.", detail: lastError }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const elapsed = Date.now() - startTime;
    console.error(`[Chat API] FATAL ERROR (${elapsed}ms):`, errorMessage);
    console.error("[Chat API] Stack:", error instanceof Error ? error.stack : "N/A");

    return new Response(
      JSON.stringify({
        error: "Server error",
        detail: process.env.NODE_ENV === "development" ? errorMessage : undefined,
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
