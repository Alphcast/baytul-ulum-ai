"use client";
import { useState } from "react";
import { Languages, Loader2, Check } from "lucide-react";
import { LANGUAGES } from "@/lib/prompts";
import { useTranslateMutation } from "@/hooks/use-translate";
import { useChatStore } from "@/hooks/use-chat";

interface TranslationBarProps {
  messageId: string;
  translations: Record<string, string>;
}

export default function TranslationBar({
  messageId,
  translations,
}: TranslationBarProps) {
  const [activeLang, setActiveLang] = useState<string | null>(null);
  const [showLangs, setShowLangs] = useState(false);
  const translateMutation = useTranslateMutation();
  const updateTranslations = useChatStore((s) => s.updateMessageTranslations);
  const messages = useChatStore((s) => s.messages);

  const handleTranslate = async (lang: string) => {
    if (translations[lang]) {
      setActiveLang(activeLang === lang ? null : lang);
      return;
    }

    const msg = messages.find((m) => m.id === messageId);
    if (!msg) return;

    setActiveLang(lang);

    translateMutation.mutate(
      { text: msg.content, language: lang },
      {
        onSuccess: (translated) => {
          updateTranslations(messageId, lang, translated);
        },
        onError: () => {
          updateTranslations(
            messageId,
            lang,
            "Translation unavailable. Please try again."
          );
        },
      }
    );
  };

  return (
    <div style={{ marginTop: 8 }}>
      <button
        className="translation-btn translation-trigger"
        onClick={() => setShowLangs(!showLangs)}
        title="Translate this response"
        style={{ gap: "4px" }}
      >
        <Languages size={13} />
        <span>Translate</span>
      </button>

      {showLangs && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 3,
            marginTop: 6,
          }}
        >
          {Object.entries(LANGUAGES).map(([code, name]) => {
            const isTranslated = !!translations[code];
            const isActive = activeLang === code;
            const isLoading = translateMutation.isPending && isActive;
            return (
              <button
                key={code}
                className={`translation-btn ${isActive ? "active" : ""}`}
                onClick={() => handleTranslate(code)}
                disabled={translateMutation.isPending && !isTranslated}
                style={{
                  justifyContent: "flex-start",
                  width: "fit-content",
                }}
              >
                {isLoading ? (
                  <Loader2 size={11} className="animate-spin" />
                ) : isTranslated ? (
                  <Check size={11} />
                ) : null}
                {isLoading ? "Translating..." : name}
              </button>
            );
          })}
        </div>
      )}

      {activeLang && translations[activeLang] && (
        <div className="translation-content" style={{ marginTop: 8 }}>
          <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wide">
            {LANGUAGES[activeLang]}
          </span>
          <p className="mt-1">{translations[activeLang]}</p>
        </div>
      )}
    </div>
  );
}
