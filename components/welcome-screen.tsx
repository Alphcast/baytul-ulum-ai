"use client";

import {
  BookOpen,
  Sparkles,
  Search,
  Scale,
  Scroll,
  HeartHandshake,
  Compass,
  ArrowRight,
  ShieldCheck,
  Quote,
} from "lucide-react";
import { useChatStore } from "@/hooks/use-chat";

interface WelcomeScreenProps {
  onSelectPrompt: (prompt: string, title?: string) => void;
  onOpenTopicModal: (topicId: string) => void;
}

export default function WelcomeScreen({
  onSelectPrompt,
  onOpenTopicModal,
}: WelcomeScreenProps) {
  const samplePrompts = [
    {
      title: "Tafsir of Surah Al-Kahf",
      description: "Explore the core themes, stories of the youths, and spiritual virtues of Surah Al-Kahf.",
      prompt: "Please provide a comprehensive Tafsir summary of Surah Al-Kahf (Chapter 18), explaining the four core stories and their spiritual lessons for modern life with authentic citations.",
      icon: Scroll,
      category: "Tafsir",
    },
    {
      title: "Authenticity of the 40 Hadith",
      description: "Study the foundational collection compiled by Imam al-Nawawi with explanations.",
      prompt: "Explain the first Hadith of Imam an-Nawawi's 40 Hadith on 'Actions are judged by intentions' (Innamal a'malu bin-niyyat) with its chain, meaning, and juristic benefits.",
      icon: BookOpen,
      category: "Hadith",
    },
    {
      title: "Principles of Islamic Finance",
      description: "Understand the prohibition of Riba, Gharar, and ethical commerce in Islamic jurisprudence.",
      prompt: "Explain the fundamental principles of Islamic finance, specifically defining Riba (usury) and Gharar (excessive ambiguity), and how modern ethical Islamic contracts operate.",
      icon: Scale,
      category: "Fiqh",
    },
    {
      title: "Du'as for Anxiety & Hardship",
      description: "Authentic supplications from the Prophet (ﷺ) during moments of trial and distress.",
      prompt: "What are the most authentic Du'as and Adhkar from the Sunnah for relieving distress, worry, grief, and anxiety? Please provide Arabic with Tashkeel, transliteration, English meaning, and references.",
      icon: HeartHandshake,
      category: "Du'a",
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto px-6 py-8 custom-scroll max-w-5xl mx-auto w-full">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#064e3b] via-[#065f46] to-[#047857] p-8 text-white shadow-md border border-emerald-700/50 mb-8">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/60 border border-emerald-400/30 text-amber-300 text-xs font-medium mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Scholarly Knowledge Engine</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight font-serif mb-2">
            بَيْتُ العُلُومِ الذَّكِي
          </h2>
          <h3 className="text-xl sm:text-2xl font-medium text-amber-200 mb-3">
            Welcome to Baytul&apos; Ulum AI
          </h3>

          <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed mb-6 font-light">
            Your dedicated portal for verified Islamic research, Qur&apos;anic Tafsir, Hadith verification, Fiqh across the four Sunni Madhhabs, Seerah, and classical Arabic linguistics.
          </p>

          <div className="flex flex-wrap items-center gap-3 text-xs text-emerald-200/80">
            <span className="flex items-center gap-1.5 bg-emerald-950/40 px-2.5 py-1 rounded-md border border-emerald-600/30">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              Verified Sunnah Sources
            </span>
            <span className="flex items-center gap-1.5 bg-emerald-950/40 px-2.5 py-1 rounded-md border border-emerald-600/30">
              <BookOpen className="w-3.5 h-3.5 text-emerald-300" />
              Four Sunni Madhhabs
            </span>
            <span className="flex items-center gap-1.5 bg-emerald-950/40 px-2.5 py-1 rounded-md border border-emerald-600/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Arabic &amp; Transliteration
            </span>
          </div>
        </div>

        {/* Decorative background watermark */}
        <div className="absolute right-0 -bottom-10 opacity-10 select-none pointer-events-none text-9xl font-serif text-white">
          العِلْم
        </div>
      </div>

      {/* Daily Spiritual Reflection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {/* Daily Ayah Card */}
        <div className="p-5 rounded-xl bg-amber-50/70 border border-amber-200/80 shadow-xs relative">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
              <Quote className="w-3.5 h-3.5 text-amber-700" />
              Ayah of Reflection
            </span>
            <span className="text-xs text-amber-700 font-medium">Surah Taha [20:114]</span>
          </div>
          <p className="font-arabic text-xl text-right text-slate-800 leading-loose mb-2" dir="rtl">
            وَقُل رَّبِّ زِدْنِي عِلْمًا
          </p>
          <p className="text-xs text-slate-600 italic">
            &ldquo;And say: &lsquo;My Lord, increase me in knowledge.&rsquo;&rdquo;
          </p>
        </div>

        {/* Daily Hadith Card */}
        <div className="p-5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 shadow-xs relative">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
              Prophetic Wisdom
            </span>
            <span className="text-xs text-emerald-700 font-medium">Sahih Muslim 2699</span>
          </div>
          <p className="font-arabic text-xl text-right text-slate-800 leading-loose mb-2" dir="rtl">
            مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ
          </p>
          <p className="text-xs text-slate-600 italic">
            &ldquo;Whoever treads a path seeking knowledge, Allah makes easy for him the path to Paradise.&rdquo;
          </p>
        </div>
      </div>

      {/* Suggested Exploration Prompts */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-semibold text-slate-800 uppercase tracking-wider">
            Explore Foundational Inquiries
          </h4>
          <span className="text-xs text-slate-500">Click any card to begin</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {samplePrompts.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={idx}
                onClick={() => onSelectPrompt(item.prompt, item.title)}
                className="group text-left p-4 rounded-xl bg-white hover:bg-emerald-50/40 border border-slate-200/90 hover:border-emerald-500/50 shadow-xs transition-all flex flex-col justify-between hover:shadow-md cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] uppercase font-semibold tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                      {item.category}
                    </span>
                  </div>
                  <h5 className="text-sm font-semibold text-slate-800 group-hover:text-emerald-800 transition-colors mb-1">
                    {item.title}
                  </h5>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-emerald-700 group-hover:text-emerald-800">
                  <span>Start inquiry</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
