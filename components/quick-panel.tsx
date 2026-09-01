"use client";

import { useState } from "react";
import {
  Moon,
  RotateCcw,
  Plus,
  Check,
  ChevronRight,
  Sparkles,
  Volume2,
  Bookmark,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { ADHKAR_LIST, DhikrItem } from "@/lib/adhkar";
import { formatArabicNumber } from "@/lib/utils";

export default function QuickPanel() {
  const [selectedCategory, setSelectedCategory] = useState<string>("morning");
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [tasbeehTotal, setTasbeehTotal] = useState<number>(0);

  const filteredAdhkar = ADHKAR_LIST.filter(
    (a) => a.category === selectedCategory || selectedCategory === "all"
  );

  const incrementCount = (id: string, target: number) => {
    const current = counts[id] || 0;
    if (current < target) {
      const next = current + 1;
      setCounts((prev) => ({ ...prev, [id]: next }));
      setTasbeehTotal((t) => t + 1);
      if (next === target) {
        toast.success("Dhikr target completed! جَزَاكَ ٱللَّٰهُ خَيْرًا");
      }
    }
  };

  const resetDhikr = (id: string) => {
    setCounts((prev) => ({ ...prev, [id]: 0 }));
  };

  const resetAll = () => {
    setCounts({});
    setTasbeehTotal(0);
    toast.info("All counters reset");
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#fdfaf4]">
      {/* Top Header */}
      <div className="p-6 border-b border-amber-900/10 bg-white shadow-2xs">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 font-serif">
              <Moon className="w-5 h-5 text-emerald-700" />
              Daily Adhkar &amp; Digital Tasbeeh (الأذكار والتسبيح)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Authentic prophetic supplications from Hisn al-Muslim with interactive counter.
            </p>
          </div>

          {/* Overall Tasbeeh Summary */}
          <div className="flex items-center gap-3">
            <div className="bg-emerald-50 border border-emerald-200/80 px-4 py-2 rounded-xl flex items-center gap-3">
              <div>
                <span className="text-[10px] text-emerald-800 uppercase font-semibold block">
                  Total Tasbeeh
                </span>
                <span className="text-xl font-bold text-emerald-950 font-mono">
                  {tasbeehTotal}
                </span>
              </div>
              <button
                onClick={resetAll}
                className="p-1.5 hover:bg-emerald-200/60 rounded-lg text-emerald-800 transition-colors"
                title="Reset All Counters"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="max-w-4xl mx-auto flex items-center gap-2 mt-4 overflow-x-auto pb-1 custom-scroll">
          {[
            { id: "morning", label: "Morning Adhkar (الصباح)" },
            { id: "evening", label: "Evening Adhkar (المساء)" },
            { id: "after_salah", label: "After Salah (أذكار الصلاة)" },
            { id: "sleep", label: "Before Sleep (النوم)" },
            { id: "general", label: "Daily Virtues (العامة)" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedCategory(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors border shrink-0 ${
                selectedCategory === tab.id
                  ? "bg-emerald-800 text-amber-200 border-emerald-900 shadow-2xs"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Adhkar Cards List */}
      <div className="flex-1 overflow-y-auto p-6 custom-scroll">
        <div className="max-w-4xl mx-auto space-y-4">
          {filteredAdhkar.map((item) => {
            const count = counts[item.id] || 0;
            const isCompleted = count >= item.targetCount;

            return (
              <div
                key={item.id}
                className={`p-5 rounded-2xl border transition-all ${
                  isCompleted
                    ? "bg-emerald-50/70 border-emerald-300"
                    : "bg-white border-slate-200/90 hover:border-emerald-200 shadow-2xs"
                }`}
              >
                {/* Arabic Text */}
                <p
                  className="font-arabic text-xl sm:text-2xl text-right text-emerald-950 leading-loose mb-3 font-semibold"
                  dir="rtl"
                >
                  {item.arabic}
                </p>

                {/* Transliteration */}
                <p className="text-xs font-medium text-emerald-800/80 mb-2 italic leading-relaxed">
                  {item.transliteration}
                </p>

                {/* English Meaning */}
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {item.translation}
                </p>

                {/* Counter & Reference Footer */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-400">
                    Ref: {item.reference}
                  </span>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => resetDhikr(item.id)}
                      className="text-xs text-slate-400 hover:text-slate-600 p-1"
                      title="Reset counter"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => incrementCount(item.id, item.targetCount)}
                      disabled={isCompleted}
                      className={`px-4 py-2 rounded-xl text-xs font-bold font-mono flex items-center gap-2 transition-all active:scale-95 cursor-pointer ${
                        isCompleted
                          ? "bg-emerald-600 text-white cursor-default"
                          : "bg-emerald-800 hover:bg-emerald-700 text-amber-200 shadow-xs"
                      }`}
                    >
                      {isCompleted ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Completed ({item.targetCount})</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4 text-amber-300" />
                          <span>
                            {count} / {item.targetCount}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
