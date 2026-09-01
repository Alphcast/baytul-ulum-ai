"use client";

import { Search, Globe, Clock, Volume2, Sparkles, Moon } from "lucide-react";
import usePrayerTimes from "@/hooks/use-prayer-times";
import { useChatStore } from "@/hooks/use-chat";

interface TopbarProps {
  onOpenSearch: () => void;
  showTranslationBar: boolean;
  setShowTranslationBar: (show: boolean) => void;
}

export default function Topbar({
  onOpenSearch,
  showTranslationBar,
  setShowTranslationBar,
}: TopbarProps) {
  const { currentView, chatTitle } = useChatStore();
  const { nextPrayer, locationName } = usePrayerTimes();

  const getViewTitle = () => {
    switch (currentView) {
      case "welcome":
        return "Baytul' Ulum Islamic AI Assistant";
      case "chat":
        return chatTitle || "Scholarly Research Dialogue";
      case "quran":
        return "Noble Qur'an Recitation Audio Hub";
      case "library":
        return "Islamic Digital Library & Classical Works";
      case "adhkar":
        return "Daily Adhkar & Digital Tasbeeh";
      case "notes":
        return "Saved Knowledge & Notes Repository";
      default:
        return "Baytul' Ulum AI";
    }
  };

  return (
    <header className="h-14 border-b border-amber-900/10 bg-white/90 backdrop-blur-md px-5 flex items-center justify-between z-10 select-none">
      {/* Current Context / Title */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200/60 flex items-center justify-center text-emerald-800 shrink-0">
          <Sparkles className="w-4 h-4 text-emerald-700" />
        </div>
        <div className="min-w-0">
          <h1 className="text-sm font-semibold text-slate-800 truncate">
            {getViewTitle()}
          </h1>
          <p className="text-[11px] text-slate-500 truncate flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Islamic Research Portal • Grounded in Qur&apos;an &amp; Sunnah</span>
          </p>
        </div>
      </div>

      {/* Center/Right widgets */}
      <div className="flex items-center gap-2.5">
        {/* Next Prayer countdown badge */}
        {nextPrayer && (
          <div
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-emerald-50/80 border border-emerald-200/70 rounded-full text-xs text-emerald-900"
            title={`Next prayer: ${nextPrayer.name} at ${nextPrayer.time} (${locationName})`}
          >
            <Clock className="w-3.5 h-3.5 text-emerald-700" />
            <span className="font-medium text-emerald-800">{nextPrayer.name}:</span>
            <span className="font-semibold text-emerald-950">{nextPrayer.time}</span>
            <span className="text-[10px] bg-emerald-200/60 px-1.5 py-0.5 rounded text-emerald-800 font-mono">
              in {nextPrayer.timeLeft}
            </span>
          </div>
        )}

        {/* Translation tool toggle */}
        <button
          onClick={() => setShowTranslationBar(!showTranslationBar)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
            showTranslationBar
              ? "bg-amber-100/80 border-amber-300 text-amber-900"
              : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700"
          }`}
          title="Toggle Multi-Language Islamic Translation Bar"
        >
          <Globe className="w-3.5 h-3.5 text-amber-700" />
          <span className="hidden md:inline">Translate</span>
        </button>

        {/* Search Modal Trigger */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg text-xs border border-slate-200 transition-colors"
          title="Search across Qur'an, Hadith & Library (Ctrl+K)"
        >
          <Search className="w-3.5 h-3.5 text-slate-400" />
          <span className="hidden md:inline text-slate-500">Quick Search</span>
          <kbd className="hidden lg:inline-block px-1.5 py-0.5 bg-slate-200/70 rounded text-[10px] text-slate-500 font-mono">
            ⌘K
          </kbd>
        </button>
      </div>
    </header>
  );
}
