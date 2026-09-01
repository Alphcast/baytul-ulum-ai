"use client";

import { useState, useEffect } from "react";
import {
  BookOpen,
  Search,
  ExternalLink,
  BookMarked,
  Filter,
  Sparkles,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import { useChatStore } from "@/hooks/use-chat";

interface BookItem {
  id: string;
  title: string;
  authors: string[];
  description: string;
  thumbnail?: string;
  category: string;
  publishedDate?: string;
  pageCount?: number;
  previewLink?: string;
  infoLink?: string;
}

const CURATED_ISLAMIC_CLASSICS: BookItem[] = [
  {
    id: "classic-1",
    title: "Sahih al-Bukhari (صحيح البخاري)",
    authors: ["Imam Muhammad ibn Isma'il al-Bukhari"],
    description: "The most authentic compilation of Prophetic traditions (Hadith) in Sunni Islam, containing over 7,000 authenticated traditions across chapters of faith, prayer, transactions, and morals.",
    category: "Hadith",
    previewLink: "https://sunnah.com/bukhari",
    thumbnail: "https://picsum.photos/seed/bukhari/300/420",
  },
  {
    id: "classic-2",
    title: "Tafsir al-Qur'an al-'Azim (Tafsir Ibn Kathir)",
    authors: ["Al-Hafiz Ibn Kathir"],
    description: "One of the most widely accepted and authoritative classical commentaries on the Holy Qur'an, explaining verses through other verses, authenticated Hadiths, and sayings of the Sahaba.",
    category: "Tafsir",
    previewLink: "https://quran.com",
    thumbnail: "https://picsum.photos/seed/ibnkathir/300/420",
  },
  {
    id: "classic-3",
    title: "Riyadh as-Saliheen (Gardens of the Righteous)",
    authors: ["Imam Yahya ibn Sharaf an-Nawawi"],
    description: "A cherished classical collection of moral and ethical traditions from the Messenger of Allah (ﷺ), organized thematically for daily spiritual cultivation.",
    category: "Hadith & Morals",
    previewLink: "https://sunnah.com/riyadussalihin",
    thumbnail: "https://picsum.photos/seed/riyadh/300/420",
  },
  {
    id: "classic-4",
    title: "Ar-Raheeq Al-Makhtum (The Sealed Nectar)",
    authors: ["Safiur Rahman Mubarakpuri"],
    description: "Award-winning authoritative biography (Seerah) of the Prophet Muhammad (ﷺ), detailing the pre-Islamic Arabian context, revelation, Makkan hardship, and Madinan establishment.",
    category: "Seerah",
    previewLink: "https://archive.org/details/TheSealedNectar_201509",
    thumbnail: "https://picsum.photos/seed/sealednectar/300/420",
  },
  {
    id: "classic-5",
    title: "Bidayat al-Mujtahid wa Nihayat al-Muqtasid",
    authors: ["Ibn Rushd (Averroes)"],
    description: "The premier classical manual of comparative Islamic jurisprudence (Fiqh), presenting the legal opinions of the four Sunni Madhhabs with their textual justifications.",
    category: "Fiqh",
    previewLink: "https://archive.org",
    thumbnail: "https://picsum.photos/seed/bidayat/300/420",
  },
  {
    id: "classic-6",
    title: "Al-Risala (The Treatise on Legal Foundations)",
    authors: ["Imam Muhammad ibn Idris al-Shafi'i"],
    description: "The seminal foundational masterpiece on Usul al-Fiqh (principles of Islamic legal theory and derivation of law from the Qur'an and Sunnah).",
    category: "Usul al-Fiqh",
    previewLink: "https://archive.org",
    thumbnail: "https://picsum.photos/seed/alrisala/300/420",
  },
];

export default function IslamicLibraryView() {
  const { setCurrentView, setConversationHistory, addMessage, setIsTyping } =
    useChatStore();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [books, setBooks] = useState<BookItem[]>(CURATED_ISLAMIC_CLASSICS);
  const [loading, setLoading] = useState(false);

  const fetchBooksFromApi = async (query: string, category: string) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/books?q=${encodeURIComponent(query || "islam")}&category=${category}`
      );
      if (res.ok) {
        const data = await res.json();
        if (data.items && data.items.length > 0) {
          const apiBooks: BookItem[] = data.items.map((item: any) => ({
            id: item.id,
            title: item.volumeInfo.title,
            authors: item.volumeInfo.authors || ["Scholarly Author"],
            description:
              item.volumeInfo.description || "Classical Islamic reference text.",
            thumbnail:
              item.volumeInfo.imageLinks?.thumbnail ||
              `https://picsum.photos/seed/${item.id}/300/420`,
            category: item.volumeInfo.categories?.[0] || "Islamic Studies",
            previewLink: item.volumeInfo.previewLink || item.volumeInfo.infoLink,
          }));
          setBooks(apiBooks);
        } else {
          setBooks(CURATED_ISLAMIC_CLASSICS);
        }
      }
    } catch {
      setBooks(CURATED_ISLAMIC_CLASSICS);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setBooks(CURATED_ISLAMIC_CLASSICS);
      return;
    }
    fetchBooksFromApi(searchQuery, activeCategory);
  };

  const handleAskAboutBook = (book: BookItem) => {
    const prompt = `Please provide a detailed scholarly overview, context, and key contents of the classical Islamic work "${book.title}" by ${book.authors.join(", ")}. Explain its significance in Islamic scholarship.`;
    setCurrentView("chat");
    // Trigger message in chat
    addMessage({
      id: `msg_${Date.now()}`,
      role: "user",
      content: prompt,
    });
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#fdfaf4]">
      {/* Header */}
      <div className="p-6 border-b border-amber-900/10 bg-white shadow-2xs">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 font-serif">
              <BookOpen className="w-5 h-5 text-emerald-700" />
              Islamic Digital Library &amp; Classical Works (المكتبة الإسلامية)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Curated classical manuscripts, Tafsir collections, Hadith compendiums, and Fiqh treatises.
            </p>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Islamic library..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-emerald-600 text-slate-800"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium transition-colors shadow-xs"
            >
              Search
            </button>
          </form>
        </div>

        {/* Category Filters */}
        <div className="max-w-6xl mx-auto flex items-center gap-2 mt-4 overflow-x-auto pb-1 custom-scroll">
          {["all", "Tafsir", "Hadith", "Fiqh", "Seerah", "Aqeedah", "Arabic"].map(
            (cat) => (
              <button
                key={cat}
                onClick={() => {
                  setActiveCategory(cat);
                  if (cat === "all") {
                    setBooks(CURATED_ISLAMIC_CLASSICS);
                  } else {
                    fetchBooksFromApi(cat, cat);
                  }
                }}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors border capitalize shrink-0 ${
                  activeCategory === cat
                    ? "bg-emerald-800 text-amber-200 border-emerald-900 shadow-2xs"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-200"
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>
      </div>

      {/* Books Grid */}
      <div className="flex-1 overflow-y-auto p-6 custom-scroll">
        <div className="max-w-6xl mx-auto">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-3 border-emerald-700 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs text-slate-500 font-medium">
                  Querying digital library catalog...
                </span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {books.map((book) => (
                <div
                  key={book.id}
                  className="bg-white border border-slate-200/90 hover:border-emerald-500/40 rounded-xl p-4 flex flex-col justify-between shadow-2xs hover:shadow-md transition-all group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                        {book.category}
                      </span>
                      {book.previewLink && (
                        <a
                          href={book.previewLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-400 hover:text-emerald-700 p-1 transition-colors"
                          title="Open external reading source"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    <h3 className="font-bold text-sm text-slate-800 group-hover:text-emerald-800 transition-colors leading-snug mb-1">
                      {book.title}
                    </h3>
                    <p className="text-xs font-medium text-emerald-900/70 mb-2">
                      {book.authors?.join(", ") || "Classical Scholar"}
                    </p>
                    <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                      {book.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={() => handleAskAboutBook(book)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:text-emerald-900 transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>Ask AI about this book</span>
                    </button>

                    {book.previewLink && (
                      <a
                        href={book.previewLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-slate-600 hover:text-emerald-800 flex items-center gap-1"
                      >
                        <span>Read</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
