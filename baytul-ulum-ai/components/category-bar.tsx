"use client";

interface CategoryBarProps {
  active: string;
  onSelect: (cat: string) => void;
}

const categories = [
  { id: "all", icon: "✦", label: "All Topics" },
  { id: "quran", icon: "📖", label: "Qur'an" },
  { id: "hadith", icon: "📜", label: "Hadith" },
  { id: "fiqh", icon: "⚖️", label: "Fiqh" },
  { id: "aqeedah", icon: "🌙", label: "Aqeedah" },
  { id: "seerah", icon: "🕌", label: "Seerah" },
  { id: "dua", icon: "🤲", label: "Du'a" },
];

export default function CategoryBar({ active, onSelect }: CategoryBarProps) {
  return (
    <div className="cat-bar">
      {categories.map((cat) => (
        <div
          key={cat.id}
          className={`cat-card ${active === cat.id ? "active" : ""}`}
          onClick={() => onSelect(cat.id)}
        >
          <span className="text-[15px]">{cat.icon}</span>
          {cat.label}
        </div>
      ))}
    </div>
  );
}
