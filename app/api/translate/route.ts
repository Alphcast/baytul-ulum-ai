import { generateText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { TRANSLATION_PROMPTS } from "@/lib/prompts";

export const maxDuration = 90;
export const dynamic = "force-dynamic";

function getProviders() {
  const providers: Array<{ name: string; model: any }> = [];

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
      { name: "Google Gemini 2.5 Flash", model: googleGemini("gemini-2.5-flash") },
      { name: "Google Gemini 2.0 Flash", model: googleGemini("gemini-2.0-flash") }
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
      { name: `OpenRouter (${idx + 1}) - gemini-2.5-flash`, model: openrouter("google/gemini-2.5-flash") },
      { name: `OpenRouter (${idx + 1}) - gemini-2.0-flash`, model: openrouter("google/gemini-2.0-flash-001") }
    );
  }

  // 3. OpenAI
  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey) {
    const openai = createOpenAI({ apiKey: openaiKey });
    providers.push(
      { name: "OpenAI GPT-4o-mini", model: openai("gpt-4o-mini") }
    );
  }

  return providers;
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

    const providers = getProviders();
    if (providers.length === 0) {
      console.warn("[Translate API] No configured AI keys found in environment.");
      return new Response(
        JSON.stringify({ error: "AI provider not configured." }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    let lastError: string = "";

    for (const provider of providers) {
      try {
        console.log(`[Translate API] Trying ${provider.name}...`);

        const { text: translated } = await generateText({
          model: provider.model,
          system: systemPrompt,
          prompt: text,
          maxTokens: 2048,
          temperature: 0.3,
        });

        if (!translated) {
          lastError = `${provider.name}: Empty translation`;
          continue;
        }

        const elapsed = Date.now() - startTime;
        console.log(`[Translate API] Done (${elapsed}ms), length:`, translated.length);
        return Response.json({ translation: translated });
      } catch (err: unknown) {
        const error = err instanceof Error ? err : new Error(String(err));
        console.error(`[Translate API] ${provider.name} FAILED:`, error.message);
        lastError = `${provider.name}: ${error.message}`;
      }
    }

    const elapsed = Date.now() - startTime;
    console.error(`[Translate API] ALL PROVIDERS FAILED (${elapsed}ms):`, lastError);
    return new Response(
      JSON.stringify({ error: "Translation service unavailable.", detail: lastError }),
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
