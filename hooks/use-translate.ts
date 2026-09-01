import { useState, useCallback } from "react";

export function useTranslate() {
  const [translating, setTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const translate = useCallback(async (text: string, language: string) => {
    if (!text.trim()) return "";
    setTranslating(true);
    setError(null);

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language }),
      });

      if (!res.ok) {
        throw new Error("Translation failed");
      }

      const data = await res.json();
      setTranslatedText(data.translation);
      return data.translation;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Translation error";
      setError(msg);
      return "";
    } finally {
      setTranslating(false);
    }
  }, []);

  return { translate, translating, translatedText, error };
}
