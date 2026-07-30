"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  QURAN_CHAPTERS,
  RECITERS,
  getAudioUrl,
  type ReciterId,
  type QuranChapter,
} from "@/lib/quran-chapters";

export default function QuranMp3View() {
  const [search, setSearch] = useState("");
  const [activeChapter, setActiveChapter] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [reciter, setReciter] = useState<ReciterId>("ar.alafasy");
  const [showReciterPicker, setShowReciterPicker] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const filtered = QURAN_CHAPTERS.filter(
    (ch) =>
      ch.englishName.toLowerCase().includes(search.toLowerCase()) ||
      ch.name.includes(search) ||
      ch.number === Number(search) ||
      ch.englishNameTranslation.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const playChapter = useCallback(
    (chapter: QuranChapter) => {
      if (activeChapter === chapter.number && audioRef.current) {
        if (isPlaying) {
          audioRef.current.pause();
          setIsPlaying(false);
        } else {
          audioRef.current.play().catch(() => {});
          setIsPlaying(true);
        }
        return;
      }

      if (audioRef.current) {
        audioRef.current.pause();
      }

      const audio = new Audio(getAudioUrl(chapter.number, reciter));
      audioRef.current = audio;
      setActiveChapter(chapter.number);

      audio.addEventListener("loadedmetadata", () => {
        setDuration(audio.duration);
        audio.play().catch(() => {});
        setIsPlaying(true);
      });

      audio.addEventListener("timeupdate", () => {
        setCurrentTime(audio.currentTime);
      });

      audio.addEventListener("ended", () => {
        setIsPlaying(false);
        setCurrentTime(0);
        const next = chapter.number < 114 ? chapter.number + 1 : 1;
        const nextCh = QURAN_CHAPTERS.find((c) => c.number === next);
        if (nextCh) {
          setTimeout(() => playChapter(nextCh), 500);
        }
      });

      audio.addEventListener("error", () => {
        setIsPlaying(false);
        setActiveChapter(null);
      });
    },
    [activeChapter, isPlaying, reciter]
  );

  const handleSeek = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (audioRef.current) {
        const time = Number(e.target.value);
        audioRef.current.currentTime = time;
        setCurrentTime(time);
      }
    },
    []
  );

  const changeReciter = useCallback(
    (newReciter: ReciterId) => {
      setReciter(newReciter);
      setShowReciterPicker(false);
      if (activeChapter && audioRef.current) {
        const chapter = QURAN_CHAPTERS.find((c) => c.number === activeChapter);
        const wasPlaying = isPlaying;
        audioRef.current.pause();
        const audio = new Audio(getAudioUrl(activeChapter, newReciter));
        audioRef.current = audio;

        audio.addEventListener("loadedmetadata", () => {
          setDuration(audio.duration);
          if (wasPlaying) {
            audio.play().catch(() => {});
            setIsPlaying(true);
          }
        });
        audio.addEventListener("timeupdate", () => {
          setCurrentTime(audio.currentTime);
        });
        audio.addEventListener("ended", () => {
          setIsPlaying(false);
          setCurrentTime(0);
          if (chapter && chapter.number < 114) {
            const nextCh = QURAN_CHAPTERS.find(
              (c) => c.number === chapter.number + 1
            );
            if (nextCh) setTimeout(() => playChapter(nextCh), 500);
          }
        });
      }
    },
    [activeChapter, isPlaying, playChapter]
  );

  const formatTime = (s: number) => {
    if (!s || !isFinite(s)) return "0:00";
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const activeCh = activeChapter
    ? QURAN_CHAPTERS.find((c) => c.number === activeChapter)
    : null;

  return (
    <div className="quran-mp3-container">
      <div className="quran-mp3-header">
        <div className="quran-mp3-title-row">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="text-emerald-600"
          >
            <path d="M9 18V5l12-2v13" />
            <circle cx="6" cy="18" r="3" />
            <circle cx="18" cy="16" r="3" />
          </svg>
          <h2 className="quran-mp3-title">Qur&apos;an MP3 Audio</h2>
        </div>
        <p className="quran-mp3-subtitle">
          Listen to the complete Holy Qur&apos;an — 114 Surahs
        </p>
      </div>

      <div className="quran-mp3-search-row">
        <div className="quran-mp3-search-wrap">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-slate-400"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            className="quran-mp3-search"
            placeholder="Search by name, number, or meaning..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              className="quran-mp3-search-clear"
              onClick={() => setSearch("")}
            >
              &times;
            </button>
          )}
        </div>
        <div className="quran-mp3-reciter-wrap">
          <button
            className="quran-mp3-reciter-btn"
            onClick={() => setShowReciterPicker(!showReciterPicker)}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
            {RECITERS.find((r) => r.id === reciter)?.name || "Reciter"}
          </button>
          {showReciterPicker && (
            <div className="quran-mp3-reciter-dropdown">
              {RECITERS.map((r) => (
                <button
                  key={r.id}
                  className={`quran-mp3-reciter-option ${reciter === r.id ? "active" : ""}`}
                  onClick={() => changeReciter(r.id)}
                >
                  {r.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="quran-mp3-chapters">
        {filtered.map((ch) => (
          <div
            key={ch.number}
            className={`quran-mp3-chapter ${activeChapter === ch.number ? "active" : ""}`}
            onClick={() => playChapter(ch)}
          >
            <div className="quran-mp3-chapter-num">{ch.number}</div>
            <div className="quran-mp3-chapter-info">
              <div className="quran-mp3-chapter-name">{ch.englishName}</div>
              <div className="quran-mp3-chapter-arabic">{ch.name}</div>
              <div className="quran-mp3-chapter-meta">
                {ch.englishNameTranslation} &middot; {ch.numberOfAyahs}{" "}
                Ayahs &middot; {ch.revelationType}
              </div>
            </div>
            <div className="quran-mp3-chapter-play">
              {activeChapter === ch.number && isPlaying ? (
                <div className="quran-mp3-eq">
                  <span /><span /><span />
                </div>
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              )}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="quran-mp3-empty">
            No surah found matching &quot;{search}&quot;
          </div>
        )}
      </div>

      {activeChapter && (
        <div className="quran-mp3-player">
          <div className="quran-mp3-player-chapter">
            <div className="quran-mp3-player-num">{activeChapter}</div>
            <div>
              <div className="quran-mp3-player-name">
                {activeCh?.englishName}
              </div>
              <div className="quran-mp3-player-arabic">
                {activeCh?.name}
              </div>
            </div>
          </div>

          <div className="quran-mp3-player-controls">
            <button
              className="quran-mp3-player-btn"
              onClick={() => {
                if (activeChapter > 1) {
                  const prev = QURAN_CHAPTERS.find(
                    (c) => c.number === activeChapter - 1
                  );
                  if (prev) playChapter(prev);
                }
              }}
              disabled={activeChapter <= 1}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="19 20 9 12 19 4 19 20" />
                <line x1="5" y1="19" x2="5" y2="5" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>

            <button
              className="quran-mp3-player-btn main"
              onClick={() => playChapter(activeCh!)}
            >
              {isPlaying ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              )}
            </button>

            <button
              className="quran-mp3-player-btn"
              onClick={() => {
                if (activeChapter < 114) {
                  const next = QURAN_CHAPTERS.find(
                    (c) => c.number === activeChapter + 1
                  );
                  if (next) playChapter(next);
                }
              }}
              disabled={activeChapter >= 114}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 4 15 12 5 20 5 4" />
                <line x1="19" y1="5" x2="19" y2="19" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </div>

          <div className="quran-mp3-player-progress">
            <span className="quran-mp3-player-time">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 0}
              value={currentTime}
              onChange={handleSeek}
              className="quran-mp3-player-slider"
            />
            <span className="quran-mp3-player-time">
              {formatTime(duration)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
