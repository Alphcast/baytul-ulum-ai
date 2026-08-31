import { streamText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { SYSTEM_PROMPT } from "@/lib/prompts";

export const maxDuration = 120;
export const dynamic = "force-dynamic";

function getProviders() {
  const providers: Array<{ name: string; model: any; id: string }> = [];

  // 1. Google Gemini (via OpenAI-compatible endpoint)
  const geminiKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY;

  if (geminiKey) {
    const googleGemini = createOpenAI({
      baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
      apiKey: geminiKey,
      name: "google-gemini",
    });

    providers.push(
      { name: "Google Gemini 2.5 Flash", model: googleGemini("gemini-2.5-flash"), id: "gemini-2.5-flash" },
      { name: "Google Gemini 2.0 Flash", model: googleGemini("gemini-2.0-flash"), id: "gemini-2.0-flash" }
    );
  }

  // 2. OpenRouter Keys
  const openRouterKeys = [
    process.env.OPENROUTER_API_KEY,
    process.env.OPENROUTER_API_KEY_2,
  ].filter((k): k is string => Boolean(k && k.trim()));

  for (const [idx, key] of openRouterKeys.entries()) {
    const openrouter = createOpenAI({
      baseURL: "https://openrouter.ai/api/v1",
      apiKey: key,
      name: `openrouter-${idx + 1}`,
      headers: {
        "HTTP-Referer": "https://baytululum.app",
        "X-Title": "Baytul' Ulum AI",
      },
    });

    providers.push(
      { name: `OpenRouter (${idx + 1}) - gemini-2.5-flash`, model: openrouter("google/gemini-2.5-flash"), id: `openrouter-gemini-2.5-${idx}` },
      { name: `OpenRouter (${idx + 1}) - gemini-2.0-flash`, model: openrouter("google/gemini-2.0-flash-001"), id: `openrouter-gemini-2.0-${idx}` }
    );
  }

  // 3. OpenAI Key
  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey) {
    const openai = createOpenAI({ apiKey: openaiKey });
    providers.push(
      { name: "OpenAI GPT-4o-mini", model: openai("gpt-4o-mini"), id: "gpt-4o-mini" },
      { name: "OpenAI GPT-4o", model: openai("gpt-4o"), id: "gpt-4o" }
    );
  }

  return providers;
}

export async function POST(req: Request) {
  const startTime = Date.now();
  console.log("[Chat API] ═══════════════════════════════════════");

  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: "Messages array is required." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const providers = getProviders();

    if (providers.length === 0) {
      console.warn("[Chat API] No configured AI keys found in environment.");
      return new Response(
        JSON.stringify({
          error: "AI provider not configured. Please set GEMINI_API_KEY, OPENROUTER_API_KEY, or OPENAI_API_KEY in environment variables.",
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    let lastError: string = "";

    for (const provider of providers) {
      try {
        console.log(`[Chat API] Trying ${provider.name}...`);

        const result = streamText({
          model: provider.model,
          system: SYSTEM_PROMPT,
          messages,
          maxTokens: 2048,
          temperature: 0.7,
          maxRetries: 0,
          onFinish: ({ text, usage }) => {
            const elapsed = Date.now() - startTime;
            console.log(
              `[Chat API] Stream completed — ${provider.name}, Chars: ${text.length}, Usage: ${JSON.stringify(
                usage
              )}, Time: ${elapsed}ms`
            );
          },
          onError: ({ error }) => {
            const elapsed = Date.now() - startTime;
            console.error(`[Chat API] Stream onError (${elapsed}ms) — ${provider.name}:`, error);
          },
        });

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
        console.error(`[Chat API] ${provider.name} FAILED (${elapsed}ms):`, error.message);
        lastError = `${provider.name}: ${error.message}`;
      }
    }

    const elapsed = Date.now() - startTime;
    console.error(`[Chat API] ALL PROVIDERS FAILED (${elapsed}ms):`, lastError);
    return new Response(
      JSON.stringify({ error: "All AI models are currently unavailable.", detail: lastError }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const elapsed = Date.now() - startTime;
    console.error(`[Chat API] FATAL ERROR (${elapsed}ms):`, errorMessage);

    return new Response(
      JSON.stringify({
        error: "Server error",
        detail: process.env.NODE_ENV === "development" ? errorMessage : undefined,
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
