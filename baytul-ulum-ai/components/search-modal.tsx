"use client";
import { useState, useRef, useEffect } from "react";
import { Search, X } from "lucide-react";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSearch: (query: string) => void;
}

export default function SearchModal({ open, onClose, onSearch }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setQuery("");
    }
  };

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 480 }}>
        <div className="flex items-center justify-between mb-3">
          <h3 style={{ marginBottom: 0 }}>Search Knowledge Base</h3>
          <button onClick={onClose} className="icon-btn" style={{ width: 28, height: 28 }}>
            <X size={14} />
          </button>
        </div>
        <p>Search the Qur&apos;an, Hadith, Fiqh, and more.</p>
        <form onSubmit={handleSubmit}>
          <div className="input-wrap" style={{ marginBottom: 16 }}>
            <Search size={15} className="text-slate-400" />
            <input
              ref={inputRef}
              className="input-textarea"
              style={{ minHeight: 22 }}
              placeholder="Search topics, verses, hadith..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="modal-close"
            style={{ background: "var(--color-emerald-800)", color: "#fff" }}
            disabled={!query.trim()}
          >
            Search
          </button>
        </form>
      </div>
    </div>
  );
}
