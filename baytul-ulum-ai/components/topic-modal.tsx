"use client";

interface TopicModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (topic: string) => void;
}

const topics = [
  { icon: "📖", label: "Qur'an & Tafsir", desc: "Quran explanation & commentary" },
  { icon: "📜", label: "Hadith Sciences", desc: "Sayings & actions of the Prophet ﷺ" },
  { icon: "⚖️", label: "Fiqh & Islamic Law", desc: "Rulings & jurisprudence" },
  { icon: "🌙", label: "Aqeedah", desc: "Islamic beliefs & theology" },
  { icon: "🕌", label: "Seerah", desc: "Life of Prophet Muhammad ﷺ" },
  { icon: "ع", label: "Arabic Language", desc: "Grammar, vocabulary & morphology" },
  { icon: "🏛️", label: "Islamic History", desc: "Civilization & notable scholars" },
  { icon: "🤲", label: "Du'a & Dhikr", desc: "Supplications & remembrance of Allah" },
];

export default function TopicModal({ open, onClose, onSelect }: TopicModalProps) {
  if (!open) return null;

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h3>Choose a Learning Topic</h3>
        <p>Select a subject to start a focused lesson with Baytul&apos; Ulum AI.</p>
        <ul className="modal-list">
          {topics.map((t) => (
            <li key={t.label} onClick={() => onSelect(t.label)}>
              {t.icon} {t.label} — {t.desc}
            </li>
          ))}
        </ul>
        <button className="modal-close" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}
