"use client";

import { useState, useEffect, useCallback } from "react";

interface IaFile {
  name: string;
  format: string;
  size: number;
}

interface OLBook {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  ia?: string[];
  publisher?: string[];
}

interface GBook {
  id: string;
  volumeInfo: {
    title: string;
    authors?: string[];
    publishedDate?: string;
    description?: string;
    pageCount?: number;
    categories?: string[];
    imageLinks?: { thumbnail?: string; smallThumbnail?: string };
    previewLink?: string;
    infoLink?: string;
  };
  accessInfo: {
    pdf?: { isAvailable: boolean; downloadLink?: string; acsTokenLink?: string };
    epub?: { isAvailable: boolean; downloadLink?: string; acsTokenLink?: string };
    webReaderLink?: string;
    viewability?: string;
    publicDomain?: boolean;
  };
  saleInfo?: { buyLink?: string };
}

type BookItem = { type: "ol"; data: OLBook } | { type: "gb"; data: GBook };

const SOURCES = [
  { id: "all", label: "All Sources" },
  { id: "openlibrary", label: "Open Library" },
  { id: "google", label: "Google Books" },
];

const SUBJECTS = [
  { id: "islam", label: "All Islamic" },
  { id: "quran", label: "Qur'an" },
  { id: "hadith", label: "Hadith" },
  { id: "fiqh", label: "Fiqh" },
  { id: "islamic_history", label: "History" },
  { id: "islamic_philosophy", label: "Philosophy" },
  { id: "sufism", label: "Tasawwuf" },
  { id: "seerah", label: "Seerah" },
];

const DOWNLOADABLE_FORMATS = ["PDF", "EPUB", "MOBI", "DJVU", "TEXT", "CHM", "DjVu"];
const PRIORITY_FORMATS = ["PDF", "EPUB", "DJVU", "DjVu"];

function formatBytes(bytes: number): string {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function IslamicLibraryView() {
  const [source, setSource] = useState("all");
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("islam");
  const [books, setBooks] = useState<BookItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [downloading, setDownloading] = useState<string | null>(null);
  const [formats, setFormats] = useState<Record<string, IaFile[]>>({});
  const [allFiles, setAllFiles] = useState<Record<string, IaFile[]>>({});

  const fetchFormats = useCallback(async (iaId: string) => {
    if (formats[iaId]) return;
    setFormats((prev) => ({ ...prev, [iaId]: [] }));
    setAllFiles((prev) => ({ ...prev, [iaId]: [] }));
    try {
      const res = await fetch(`https://archive.org/metadata/${iaId}`);
      if (!res.ok) return;
      const data = await res.json();
      const all: IaFile[] = data.files || [];
      const bookFiles = all.filter((f) => DOWNLOADABLE_FORMATS.includes(f.format));
      bookFiles.sort((a, b) => {
        const aP = PRIORITY_FORMATS.includes(a.format) ? 0 : 1;
        const bP = PRIORITY_FORMATS.includes(b.format) ? 0 : 1;
        if (aP !== bP) return aP - bP;
        return (a.size || 0) - (b.size || 0);
      });
      setFormats((prev) => ({ ...prev, [iaId]: bookFiles }));

      const otherFiles = all.filter(
        (f) =>
          !["_meta.sqlite", "_meta.xml", "_meta.mrc", "xxx"].includes(f.name) &&
          !f.format?.includes("Thumb") &&
          !f.format?.includes("Metadata") &&
          !f.name.endsWith(".xml") &&
          !f.name.endsWith(".sqlite") &&
          !f.name.endsWith(".torrent")
      );
      otherFiles.sort((a, b) => (b.size || 0) - (a.size || 0));
      setAllFiles((prev) => ({ ...prev, [iaId]: otherFiles }));
    } catch {
      setFormats((prev) => ({ ...prev, [iaId]: [] }));
      setAllFiles((prev) => ({ ...prev, [iaId]: [] }));
    }
  }, [formats]);

  const proxyDl = (url: string, filename: string) =>
    `/api/download?url=${encodeURIComponent(url)}&filename=${encodeURIComponent(filename)}`;

  const fetchBooks = useCallback(
    async (src: string, subj: string, q: string) => {
      setLoading(true);
      setError("");
      setFormats({});
      setAllFiles({});
      setDownloading(null);
      try {
        const params = new URLSearchParams();
        if (q.trim()) params.set("q", q.trim());
        else params.set("subject", subj);
        params.set("source", src);
        params.set("maxResults", "24");

        const res = await fetch(`/api/books?${params}`);
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to fetch books");
        }
        const data = await res.json();
        const items: BookItem[] = [];

        if (data.source === "openlibrary" || src === "openlibrary") {
          const docs: OLBook[] = data.docs || [];
          const works: OLBook[] = data.works || [];
          docs.forEach((b) => items.push({ type: "ol", data: b }));
          works.forEach((b) => items.push({ type: "ol", data: b }));
        } else if (data.source === "google" || src === "google") {
          (data.items || []).forEach((b: GBook) => {
            if (b?.volumeInfo?.title) items.push({ type: "gb", data: b });
          });
        } else if (data.source === "all") {
          (data.google?.items || []).forEach((b: GBook) => {
            if (b?.volumeInfo?.title) items.push({ type: "gb", data: b });
          });
          const ol = data.openlibrary || {};
          (ol.docs || []).forEach((b: OLBook) => items.push({ type: "ol", data: b }));
          (ol.works || []).forEach((b: OLBook) => items.push({ type: "ol", data: b }));
        }
        setBooks(items);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load library");
        setBooks([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchBooks(source, subject, query);
  }, [source, subject, fetchBooks]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBooks(source, subject, query);
  };

  const handleSourceClick = (srcId: string) => {
    setSource(srcId);
  };

  const handleSubjectClick = (subjId: string) => {
    setSubject(subjId);
    setQuery("");
  };

  const sourceLabel = SOURCES.find((s) => s.id === source)?.label || "All Sources";

  return (
    <div className="lib-container">
      <div className="lib-header">
        <div className="lib-title-row">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-emerald-600)" strokeWidth="1.8">
            <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z" />
            <path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z" />
          </svg>
          <span className="lib-title">Islamic Library</span>
        </div>
        <div className="lib-subtitle">Browse and download Islamic texts from multiple sources</div>
      </div>

      <form className="lib-search-row" onSubmit={handleSearch}>
        <div className="lib-search-wrap">
          <svg className="lib-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            className="lib-search-input"
            type="text"
            placeholder={source === "google" ? "Search Google Books..." : "Search Open Library..."}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button type="button" className="lib-search-clear" onClick={() => { setQuery(""); fetchBooks(source, subject, ""); }}>
              &times;
            </button>
          )}
        </div>
        <button type="submit" className="lib-search-btn">Search</button>
      </form>

      <div className="lib-sources">
        {SOURCES.map((s) => (
          <button
            key={s.id}
            className={`lib-source-btn ${source === s.id ? "active" : ""}`}
            onClick={() => handleSourceClick(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="lib-subjects">
        {SUBJECTS.map((s) => (
          <button
            key={s.id}
            className={`lib-subject-btn ${subject === s.id ? "active" : ""}`}
            onClick={() => handleSubjectClick(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="lib-books">
        {loading && (
          <div className="lib-loading">
            <div className="lib-spinner" />
            <span>Loading books...</span>
          </div>
        )}
        {error && <div className="lib-error">{error}</div>}
        {!loading && !error && books.length === 0 && (
          <div className="lib-empty">
            <p>No books found. Try a different search, category, or source.</p>
          </div>
        )}
        {!loading &&
          books.map((item, idx) => {
            if (item.type === "ol") return renderOLBook(item.data, idx, downloading, formats, allFiles, setDownloading, fetchFormats, proxyDl);
            return renderGBook(item.data);
          })}
      </div>

      <div className="lib-footer">
        Powered by{" "}
        <a href="https://openlibrary.org" target="_blank" rel="noopener noreferrer">Open Library</a>
        <span className="lib-footer-sep"> & </span>
        <a href="https://books.google.com" target="_blank" rel="noopener noreferrer">Google Books</a>
      </div>
    </div>
  );
}

function renderOLBook(
  book: OLBook,
  idx: number,
  downloading: string | null,
  formats: Record<string, IaFile[]>,
  allFiles: Record<string, IaFile[]>,
  setDownloading: (id: string | null) => void,
  fetchFormats: (iaId: string) => void,
  proxyDl: (url: string, filename: string) => string
) {
  const coverUrl = book.cover_i
    ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
    : null;
  const iaId = book.ia?.[0];
  const bookFormats = iaId ? formats[iaId] : undefined;
  const isLoadingFormats = iaId ? downloading === iaId && !bookFormats : false;
  const showFormats = iaId ? downloading === iaId && bookFormats && bookFormats.length > 0 : false;

  return (
    <div key={book.key || `ol-${idx}`} className="lib-book-card">
      <div className="lib-book-cover">
        {coverUrl ? (
          <img src={coverUrl} alt={book.title} className="lib-book-img" />
        ) : (
          <div className="lib-book-cover-placeholder">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
            </svg>
          </div>
        )}
      </div>
      <div className="lib-book-info">
        <div className="lib-book-title">{book.title}</div>
        {book.author_name && (
          <div className="lib-book-author">by {book.author_name.slice(0, 2).join(", ")}</div>
        )}
        {book.first_publish_year && (
          <div className="lib-book-year">{book.first_publish_year}</div>
        )}
        {iaId && <div className="lib-book-badge">Open Library</div>}
      </div>
      <div className="lib-book-actions">
        {iaId && !showFormats && bookFormats === undefined && (
          <button
            className="lib-dl-btn"
            onClick={() => {
              setDownloading(iaId);
              fetchFormats(iaId);
            }}
            disabled={isLoadingFormats}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            {isLoadingFormats ? "..." : "Download"}
          </button>
        )}
        {iaId && showFormats && (
          <div className="lib-fmt-group">
            <div className="lib-fmt-label">Choose format:</div>
            <div className="lib-fmt-options">
              {bookFormats!.map((f) => (
                <a
                  key={f.name}
                  href={proxyDl(`https://archive.org/download/${iaId}/${f.name}`, f.name)}
                  className="lib-fmt-btn"
                  title={`${f.format} — ${formatBytes(f.size)}`}
                >
                  {f.format}
                  {f.size > 0 && <span className="lib-fmt-size">{formatBytes(f.size)}</span>}
                </a>
              ))}
            </div>
          </div>
        )}
        {iaId && downloading === iaId && bookFormats && bookFormats.length === 0 && allFiles[iaId] && allFiles[iaId].length > 0 && (
          <div className="lib-fmt-group">
            <div className="lib-fmt-label">Available files:</div>
            <div className="lib-fmt-options">
              {allFiles[iaId].slice(0, 5).map((f) => (
                <a
                  key={f.name}
                  href={proxyDl(`https://archive.org/download/${iaId}/${f.name}`, f.name)}
                  className="lib-fmt-btn"
                  title={`${f.format || "Unknown"} — ${formatBytes(f.size)}`}
                >
                  {f.format || "FILE"}
                  {f.size > 0 && <span className="lib-fmt-size">{formatBytes(f.size)}</span>}
                </a>
              ))}
            </div>
          </div>
        )}
        {iaId && downloading === iaId && bookFormats && bookFormats.length === 0 && (!allFiles[iaId] || allFiles[iaId].length === 0) && (
          <a
            href={`https://archive.org/details/${iaId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="lib-dl-btn"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            View on Archive.org
          </a>
        )}
        {!iaId && (
          <span className="lib-no-dl">No download available</span>
        )}
      </div>
    </div>
  );
}

function renderGBook(book: GBook) {
  const info = book.volumeInfo;
  const coverUrl = info.imageLinks?.thumbnail
    ? info.imageLinks.thumbnail.replace("http:", "https:")
    : null;
  const pdfDl = book.accessInfo?.pdf?.downloadLink;
  const epubDl = book.accessInfo?.epub?.downloadLink;
  const webLink = book.accessInfo?.webReaderLink || info.previewLink || info.infoLink;
  const isPubDomain = book.accessInfo?.publicDomain === true;
  const hasDl = !!(pdfDl || epubDl);

  return (
    <div key={book.id} className="lib-book-card">
      <div className="lib-book-cover">
        {coverUrl ? (
          <img src={coverUrl} alt={info.title} className="lib-book-img" />
        ) : (
          <div className="lib-book-cover-placeholder">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
            </svg>
          </div>
        )}
      </div>
      <div className="lib-book-info">
        <div className="lib-book-title">{info.title}</div>
        {info.authors && (
          <div className="lib-book-author">by {info.authors.slice(0, 2).join(", ")}</div>
        )}
        {info.publishedDate && (
          <div className="lib-book-year">{info.publishedDate.slice(0, 4)}</div>
        )}
        {info.pageCount && <div className="lib-book-pages">{info.pageCount} pages</div>}
        {isPubDomain && <div className="lib-book-badge">Public Domain</div>}
        {!isPubDomain && info.categories && info.categories.length > 0 && (
          <div className="lib-book-badge lib-badge-subtle">{info.categories[0].split("/").pop()?.trim()}</div>
        )}
      </div>
      <div className="lib-book-actions">
        {pdfDl && (
          <a
            href={`/api/download?url=${encodeURIComponent(pdfDl)}&filename=${encodeURIComponent(info.title.replace(/[^a-zA-Z0-9 ]/g, "_") + ".pdf")}`}
            className="lib-dl-btn"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            PDF
          </a>
        )}
        {epubDl && (
          <a
            href={`/api/download?url=${encodeURIComponent(epubDl)}&filename=${encodeURIComponent(info.title.replace(/[^a-zA-Z0-9 ]/g, "_") + ".epub")}`}
            className="lib-dl-btn"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            EPUB
          </a>
        )}
        {!hasDl && webLink && (
          <a
            href={webLink}
            target="_blank"
            rel="noopener noreferrer"
            className="lib-dl-btn lib-preview-btn"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            Preview
          </a>
        )}
        {!hasDl && !webLink && (
          <span className="lib-no-dl">No download</span>
        )}
      </div>
    </div>
  );
}
