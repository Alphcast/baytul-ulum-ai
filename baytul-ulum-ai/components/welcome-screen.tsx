"use client";

interface WelcomeScreenProps {
  onSendSuggestion: (text: string) => void;
}

export default function WelcomeScreen({ onSendSuggestion }: WelcomeScreenProps) {
  const suggestions = [
    {
      icon: "📖",
      bg: "#ecfdf5",
      text: "Explain Surah Al-Fatiha — its meaning, virtues, and tafsir",
      label: "Qur'an & Tafsir",
    },
    {
      icon: "🕌",
      bg: "#fffbeb",
      text: "What are the conditions and pillars of Salah?",
      label: "Fiqh & Practice",
    },
    {
      icon: "🌙",
      bg: "#eff6ff",
      text: "Overview of the Seerah of Prophet Muhammad ﷺ",
      label: "Seerah",
    },
    {
      icon: "🤲",
      bg: "#fdf4ff",
      text: "Teach me essential Du'as from the Sunnah",
      label: "Du'a & Adhkar",
    },
  ];

  const pills = [
    "Six Pillars of Iman",
    "Zakat Guide",
    "Morning Adhkar",
    "Seeking Knowledge",
    "Story of Yusuf ﷺ",
  ];

  const pillPrompts: Record<string, string> = {
    "Six Pillars of Iman": "What are the six pillars of Iman?",
    "Zakat Guide": "Explain Zakat calculation with examples",
    "Morning Adhkar": "Dua for morning and evening (Adhkar)",
    "Seeking Knowledge": "What does Islam say about seeking knowledge?",
    "Story of Yusuf ﷺ": "Story of Prophet Yusuf (Joseph) from the Quran",
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 overflow-y-auto">
      <div className="welcome-bismillah">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</div>
      <div className="welcome-greeting">As-salāmu ʿalaykum, Cast</div>
      <div className="welcome-sub">
        Your personal Islamic learning companion. Ask about the Qur&apos;an,
        Hadith, Fiqh, Seerah, Arabic language, and more — grounded in authentic
        scholarship.
      </div>

      <div className="grid grid-cols-2 gap-3 w-full max-w-[600px] mb-8">
        {suggestions.map((s, i) => (
          <div
            key={i}
            className="suggest-card"
            onClick={() => onSendSuggestion(s.text)}
          >
            <div className="suggest-icon" style={{ background: s.bg }}>
              {s.icon}
            </div>
            <div>
              <div className="suggest-text">{s.text}</div>
              <div className="suggest-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 flex-wrap justify-center">
        {pills.map((p) => (
          <div
            key={p}
            className="pill"
            onClick={() => onSendSuggestion(pillPrompts[p])}
          >
            {p}
          </div>
        ))}
      </div>
    </div>
  );
}
