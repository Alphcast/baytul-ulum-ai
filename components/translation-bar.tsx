"use client";

import { useState } from "react";
import { Globe, ArrowRight, Check, Copy, X } from "lucide-react";
import { toast } from "sonner";
import { useTranslate } from "@/hooks/use-translate";

interface TranslationBarProps {
  onClose: () => void;
}

export default function TranslationBar({ onClose }: TranslationBarProps) {
  const [inputText, setInputText] = useState("");
  const [targetLang, setTargetLang] = useState("ar");
  const { translate, translating, translatedText } = useTranslate();

  const handleTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    await translate(inputText.trim(), targetLang);
  };

  const handleCopy = () => {
    if (!translatedText) return;
    navigator.clipboard.writeText(translatedText);
    toast.success("Translation copied to clipboard");
  };

  return (
    <div className="bg-amber-50/90 border-b border-amber-200/80 p-4 transition-all animate-in slide-in-from-top duration-150">
      <div className="max-w-4xl mx-auto flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-amber-800" />
            <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wider">
              Islamic Translation Bar (مترجم العلوم الإسلامية)
            </h4>
          </div>
          <button
            onClick={onClose}
            className="text-amber-800/60 hover:text-amber-950 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleTranslate} className="flex flex-col sm:flex-row items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Enter Islamic text, ayah, or term to translate..."
            className="flex-1 w-full text-xs bg-white border border-amber-300/80 rounded-lg px-3 py-2 text-slate-800 focus:outline-amber-600"
          />

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="text-xs bg-white border border-amber-300/80 rounded-lg px-3 py-2 text-slate-800 focus:outline-amber-600"
            >
              <option value="ar">Arabic (العربية)</option>
              <option value="en">English</option>
              <option value="ur">Urdu (اردو)</option>
              <option value="fr">French (Français)</option>
              <option value="id">Indonesian (Bahasa)</option>
              <option value="tr">Turkish (Türkçe)</option>
              <option value="ha">Hausa</option>
              <option value="yo">Yoruba</option>
              <option value="bn">Bengali (বাংলা)</option>
            </select>

            <button
              type="submit"
              disabled={translating || !inputText.trim()}
              className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-50 flex items-center gap-1.5 shrink-0"
            >
              <span>{translating ? "Translating..." : "Translate"}</span>
            </button>
          </div>
        </form>

        {translatedText && (
          <div className="p-3 bg-white rounded-xl border border-amber-200 flex items-start justify-between gap-3 mt-1">
            <p
              className={`text-xs text-slate-800 leading-relaxed ${
                targetLang === "ar" || targetLang === "ur"
                  ? "font-arabic text-sm text-right flex-1"
                  : "flex-1"
              }`}
              dir={targetLang === "ar" || targetLang === "ur" ? "rtl" : "ltr"}
            >
              {translatedText}
            </p>
            <button
              onClick={handleCopy}
              className="p-1.5 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-800 shrink-0 transition-colors"
              title="Copy translation"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
