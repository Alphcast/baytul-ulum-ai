import { useCallback } from "react";

interface StreamOptions {
  onChunk: (chunk: string) => void;
  onComplete: (fullText: string) => void;
  onError: (error: Error) => void;
}

export function useChatStream() {
  const send = useCallback(
    async ({
      messages,
      options,
    }: {
      messages: Array<{ role: "user" | "assistant"; content: string }>;
      options: StreamOptions;
    }) => {
      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages }),
        });

        if (!response.ok) {
          let errorMsg = `Server error ${response.status}`;
          try {
            const errJson = await response.json();
            errorMsg = errJson.error || errJson.detail || errorMsg;
          } catch {
            // ignore
          }
          throw new Error(errorMsg);
        }

        if (!response.body) {
          throw new Error("No response body received");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullText = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });

          // Check if response is AI SDK data stream (lines starting with '0:' or 'd:' etc.) or raw text
          const lines = chunk.split("\n");
          for (const line of lines) {
            if (line.startsWith("0:")) {
              try {
                const textPart = JSON.parse(line.slice(2));
                if (typeof textPart === "string") {
                  fullText += textPart;
                  options.onChunk(fullText);
                }
              } catch {
                // If parse fails, append raw
                const cleaned = line.slice(2).replace(/^"/, "").replace(/"$/, "");
                fullText += cleaned;
                options.onChunk(fullText);
              }
            } else if (!line.startsWith("d:") && !line.startsWith("e:") && line.trim().length > 0) {
              // Standard text chunk
              fullText += line;
              options.onChunk(fullText);
            }
          }
        }

        options.onComplete(fullText);
      } catch (err: unknown) {
        const error = err instanceof Error ? err : new Error(String(err));
        options.onError(error);
      }
    },
    []
  );

  return { send };
}
