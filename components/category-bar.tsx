"use client";

import { Book, Scroll, Scale, HeartHandshake, History, Globe } from "lucide-react";
import { useChatStore } from "@/hooks/use-chat";
import { cn } from "@/lib/utils";

export const CATEGORIES = [
  { id: "all", label: "All Islamic Knowledge", icon: Book, color: "text-emerald-700" },
  { id: "tafsir", label: "Tafsir & Qur'an Exegesis", icon: Scroll, color: "text-emerald-800" },
  { id: "hadith", label: "Hadith Sciences & Authenticity", icon: Book, color: "text-amber-800" },
  { id: "fiqh", label: "Fiqh & Juristic Rulings", icon: Scale, color: "text-indigo-800" },
  { id: "seerah", label: "Prophetic Seerah & History", icon: History, color: "text-rose-800" },
  { id: "dua", label: "Du'as & Adhkar", icon: HeartHandshake, color: "text-emerald-700" },
  { id: "arabic", label: "Classical Arabic Grammar", icon: Globe, color: "text-teal-800" },
];

export default function CategoryBar() {
  const { activeCategory, setActiveCategory } = useChatStore();

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto py-2.5 px-6 border-b border-amber-900/10 bg-[#fbf8f0]/80 shrink-0 custom-scroll">
      {CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        const isActive = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition-all border shrink-0",
              isActive
                ? "bg-emerald-800 text-amber-200 border-emerald-900 shadow-sm font-medium"
                : "bg-white/80 text-slate-700 hover:bg-emerald-50/60 border-emerald-900/10 hover:border-emerald-700/30"
            )}
          >
            <Icon className={cn("w-3.5 h-3.5", isActive ? "text-amber-300" : cat.color)} />
            <span>{cat.label}</span>
          </button>
        );
      })}
    </div>
  );
}
