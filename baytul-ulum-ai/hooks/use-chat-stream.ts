"use client";

import { useCallback, useRef } from "react";

interface UseChatStreamOptions {
  onChunk: (text: string) => void;
  onComplete: (fullText: string) => void;
  onError: (error: Error) => void;
}

const STREAM_TIMEOUT_MS = 120000;

export function useChatStream() {
  const abortRef = useRef<AbortController | null>(null);

  const send = useCallback(
    async ({
      messages,
      options,
    }: {
      messages: { role: string; content: string }[];
      options: UseChatStreamOptions;
    }) => {
      console.log("[useChatStream] ═══════════════════════════════════════");
      console.log("[useChatStream] Sending", messages.length, "messages to /api/chat");

      abortRef.current?.abort();
      abortRef.current = new AbortController();

      const timeoutId = setTimeout(() => {
        console.error("[useChatStream] TIMEOUT after", STREAM_TIMEOUT_MS, "ms");
        abortRef.current?.abort();
      }, STREAM_TIMEOUT_MS);

      let resp: Response;
      try {
        resp = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages }),
          signal: abortRef.current.signal,
        });
      } catch (fetchErr: unknown) {
        clearTimeout(timeoutId);
        const err = fetchErr instanceof Error ? fetchErr : new Error(String(fetchErr));
        console.error("[useChatStream] FETCH FAILED:", err.message);
        options.onError(err);
        throw err;
      }

      console.log("[useChatStream] HTTP", resp.status, resp.statusText);

      if (!resp.ok) {
        let errorBody = "";
        try {
          errorBody = await resp.text();
        } catch {
          // ignore
        }
        clearTimeout(timeoutId);
        console.error("[useChatStream] NON-OK:", resp.status, errorBody.slice(0, 500));

        let userMessage = `Server error ${resp.status}`;
        try {
          const errorJson = JSON.parse(errorBody);
          if (errorJson.error) userMessage = errorJson.error;
          if (errorJson.detail) userMessage += ` — ${errorJson.detail}`;
        } catch {
          // not JSON
        }

        const err = new Error(userMessage);
        options.onError(err);
        throw err;
      }

      const reader = resp.body?.getReader();
      if (!reader) {
        clearTimeout(timeoutId);
        console.error("[useChatStream] No readable stream on response");
        const err = new Error("No readable stream");
        options.onError(err);
        throw err;
      }

      const decoder = new TextDecoder();
      let aiText = "";
      let buffer = "";
      let hasReceivedData = false;

      console.log("[useChatStream] Reading stream...");

      try {
        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            console.log("[useChatStream] Stream ended. Text length:", aiText.length);
            break;
          }

          hasReceivedData = true;
          const chunk = decoder.decode(value, { stream: true });
          buffer += chunk;

          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;

            const colonIndex = trimmed.indexOf(":");
            if (colonIndex === -1) continue;

            const prefix = trimmed.slice(0, colonIndex);
            const payload = trimmed.slice(colonIndex + 1);

            if (prefix === "0") {
              try {
                const content = JSON.parse(payload);
                if (typeof content === "string") {
                  aiText += content;
                  options.onChunk(aiText);
                }
              } catch {
                // skip unparseable text chunk
              }
            } else if (prefix === "3") {
              try {
                const errorText = JSON.parse(payload);
                console.error("[useChatStream] Server error in stream:", errorText);
              } catch {
                // skip
              }
            }
          }
        }

        if (buffer.trim()) {
          const trimmed = buffer.trim();
          const colonIndex = trimmed.indexOf(":");
          if (colonIndex > 0) {
            const prefix = trimmed.slice(0, colonIndex);
            const payload = trimmed.slice(colonIndex + 1);

            if (prefix === "0") {
              try {
                const content = JSON.parse(payload);
                if (typeof content === "string") {
                  aiText += content;
                }
              } catch {
                // skip
              }
            }
          }
        }
      } catch (streamErr: unknown) {
        clearTimeout(timeoutId);
        const err = streamErr instanceof Error ? streamErr : new Error(String(streamErr));
        console.error("[useChatStream] Stream read error:", err.message);
        if (aiText) {
          console.log("[useChatStream] Recovering partial text, length:", aiText.length);
          options.onChunk(aiText);
        }
        options.onError(err);
        return aiText;
      }

      clearTimeout(timeoutId);

      if (!aiText && !hasReceivedData) {
        console.error("[useChatStream] No data received at all");
        const err = new Error("AI did not return a response. The model may be unavailable.");
        options.onError(err);
        throw err;
      }

      console.log("[useChatStream] ═══════════════════════════════════════");
      console.log("[useChatStream] COMPLETE. Text length:", aiText.length);
      console.log("[useChatStream] Preview:", aiText.slice(0, 150));
      options.onComplete(aiText);
      return aiText;
    },
    []
  );

  const abort = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return { send, abort };
}
