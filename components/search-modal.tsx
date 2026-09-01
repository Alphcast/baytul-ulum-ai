"use client";

import { useState, useEffect } from "react";
import { Search, X, Volume2, BookOpen, Sparkles, ArrowRight } from "lucide-react";
import { SURAHS } from "@/lib/quran-chapters";
import { useChatStore } from "@/hooks/use-chat";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPrompt: (prompt: string, title?: string) => void;
}

export default function SearchModal({
  isOpen,
  onClose,
  onSelectPrompt,
}: SearchModalProps) {
  const [query, setQuery] = useState("");
  const { setCurrentView, setActiveSurahId } = useChatStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const matchedSurahs = SURAHS.filter(
    (s) =>
      s.name_english.toLowerCase().includes(query.toLowerCase()) ||
      s.name_arabic.includes(query) ||
      s.name_translation.toLowerCase().includes(query.toLowerCase()) ||
      String(s.id) === query.trim()
  ).slice(0, 5);

  const handleSurahClick = (surahId: number) => {
    setActiveSurahId(surahId);
    setCurrentView("quran");
    onClose();
  };

  const handleDirectAsk = () => {
    if (!query.trim()) return;
    onSelectPrompt(query.trim(), query.trim().slice(0, 30));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-start justify-center pt-20 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Search input bar */}
        <div className="p-4 border-b border-slate-100 flex items-center gap-3">
          <Search className="w-5 h-5 text-emerald-700 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleDirectAsk();
            }}
            placeholder="Search Qur'an, Islamic rulings, or ask an inquiry..."
            className="w-full text-sm bg-transparent outline-hidden text-slate-800 placeholder:text-slate-400"
          />
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-slate-100 text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Container */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-3 custom-scroll">
          {/* Ask AI action option */}
          {query.trim() && (
            <button
              onClick={handleDirectAsk}
              className="w-full text-left p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200/80 transition-colors flex items-center justify-between group"
            >
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-emerald-700" />
                <span className="text-xs font-semibold text-emerald-950">
                  Ask AI Scholar: &ldquo;{query}&rdquo;
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-emerald-700 group-hover:translate-x-1 transition-transform" />
            </button>
          )}

          {/* Surahs Section */}
          {matchedSurahs.length > 0 && (
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5">
                Noble Qur&apos;an Surahs
              </div>
              <div className="space-y-1">
                {matchedSurahs.map((surah) => (
                  <div
                    key={surah.id}
                    onClick={() => handleSurahClick(surah.id)}
                    className="p-2.5 rounded-lg hover:bg-slate-50 flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center font-mono">
                        {surah.id}
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-slate-800">
                          {surah.name_english}
                        </span>
                        <span className="text-[11px] text-slate-400 ml-2">
                          ({surah.name_translation})
                        </span>
                      </div>
                    </div>
                    <span className="font-arabic text-base text-emerald-900 font-semibold">
                      {surah.name_arabic}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick shortcuts */}
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5">
              Popular Islamic Searches
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                "Virtues of Ayat al-Kursi",
                "Rulings on Traveling Prayer (Qasr)",
                "How to calculate Zakat on Gold",
                "Story of Prophet Yusuf (AS)",
              ].map((topic, i) => (
                <button
                  key={i}
                  onClick={() => {
                    onSelectPrompt(topic, topic);
                    onClose();
                  }}
                  className="text-left p-2 rounded-lg bg-slate-50 hover:bg-emerald-50 text-xs text-slate-700 hover:text-emerald-800 transition-colors truncate"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-[11px] text-slate-400">
          <span>Press Enter to inquire</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
