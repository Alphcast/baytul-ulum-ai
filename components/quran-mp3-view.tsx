"use client";

import { useState, useRef, useEffect } from "react";
import {
  Play,
  Pause,
  Volume2,
  Download,
  Search,
  Check,
  Disc,
  Clock,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { SURAHS, RECITERS, getAudioUrl, Surah, Reciter } from "@/lib/quran-chapters";
import { useChatStore } from "@/hooks/use-chat";

export default function QuranMp3View() {
  const { reciterId, setReciterId, activeSurahId, setActiveSurahId } = useChatStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const selectedReciter =
    RECITERS.find((r) => r.id === reciterId) || RECITERS[0];
  const currentSurah =
    SURAHS.find((s) => s.id === activeSurahId) || SURAHS[0];

  const currentAudioUrl = getAudioUrl(selectedReciter.serverUrl, currentSurah.id);

  const filteredSurahs = SURAHS.filter(
    (s) =>
      s.name_english.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.name_arabic.includes(searchTerm) ||
      s.name_translation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(s.id).includes(searchTerm)
  );

  const handlePlaySurah = (surahId: number) => {
    if (activeSurahId === surahId && isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      setActiveSurahId(surahId);
      setIsPlaying(true);
      setTimeout(() => {
        audioRef.current?.play().catch((err) => {
          console.warn("Audio play error:", err);
        });
      }, 50);
    }
  };

  const togglePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch((err) => console.warn(err));
      setIsPlaying(true);
    }
  };

  const handleDownload = async (surah: Surah) => {
    setDownloadingId(surah.id);
    const audioUrl = getAudioUrl(selectedReciter.serverUrl, surah.id);
    const filename = `${String(surah.id).padStart(3, "0")}_${surah.name_english}_${selectedReciter.subfolder}.mp3`;

    try {
      // Use our server download proxy or direct anchor
      const proxyUrl = `/api/download?url=${encodeURIComponent(audioUrl)}&filename=${encodeURIComponent(filename)}`;
      const anchor = document.createElement("a");
      anchor.href = proxyUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      toast.success(`Download started for Surah ${surah.name_english}`);
    } catch {
      toast.error("Could not download recitation file");
    } finally {
      setDownloadingId(null);
    }
  };

  const formatSec = (sec: number) => {
    if (isNaN(sec) || sec === 0) return "00:00";
    const mins = Math.floor(sec / 60);
    const remaining = Math.floor(sec % 60);
    return `${String(mins).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#fdfaf4]">
      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        src={currentAudioUrl}
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
          }
        }}
        onLoadedMetadata={() => {
          if (audioRef.current) {
            setDuration(audioRef.current.duration);
          }
        }}
        onEnded={() => {
          setIsPlaying(false);
          // Auto advance to next surah
          if (activeSurahId < 114) {
            handlePlaySurah(activeSurahId + 1);
          }
        }}
      />

      {/* Header controls & reciter selector */}
      <div className="p-6 border-b border-amber-900/10 bg-white shadow-2xs">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 font-serif">
              <Volume2 className="w-5 h-5 text-emerald-700" />
              Noble Qur&apos;an Audio Hub (القرآن الكريم)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              High-definition audio recitations across all 114 Surahs from world-renowned Qurra.
            </p>
          </div>

          {/* Reciter Selector */}
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-slate-600 whitespace-nowrap">
              Qari / Reciter:
            </label>
            <select
              value={reciterId}
              onChange={(e) => {
                setReciterId(e.target.value);
                setIsPlaying(false);
              }}
              className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-emerald-600 font-medium"
            >
              {RECITERS.map((rec) => (
                <option key={rec.id} value={rec.id}>
                  {rec.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Current Active Player Bar */}
        <div className="max-w-6xl mx-auto mt-4 p-4 rounded-xl bg-gradient-to-r from-emerald-900 to-emerald-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4">
            <button
              onClick={togglePlayPause}
              className="w-12 h-12 rounded-full bg-amber-400 hover:bg-amber-300 text-emerald-950 flex items-center justify-center transition-transform active:scale-95 shadow-md shrink-0 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-800/80 text-amber-300">
                  Surah {currentSurah.id}
                </span>
                <span className="font-bold text-sm text-white">
                  {currentSurah.name_english} ({currentSurah.name_translation})
                </span>
                <span className="font-arabic text-amber-300 text-base font-semibold">
                  {currentSurah.name_arabic}
                </span>
              </div>
              <p className="text-xs text-emerald-200/80 mt-0.5">
                Reciter: {selectedReciter.name} • {currentSurah.verses_count} Verses ({currentSurah.revelation_place})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 w-full sm:w-auto">
            {/* Progress bar */}
            <div className="flex-1 sm:w-48 flex items-center gap-2 text-[11px] font-mono text-emerald-300/80">
              <span>{formatSec(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setCurrentTime(val);
                  if (audioRef.current) audioRef.current.currentTime = val;
                }}
                className="w-full accent-amber-400 cursor-pointer h-1.5 bg-emerald-800 rounded-lg"
              />
              <span>{formatSec(duration)}</span>
            </div>

            <button
              onClick={() => handleDownload(currentSurah)}
              className="p-2 rounded-lg bg-emerald-800/60 hover:bg-emerald-800 text-amber-300 text-xs flex items-center gap-1.5 transition-colors shrink-0"
              title="Download this recitation MP3"
            >
              <Download className="w-4 h-4" />
              <span className="hidden md:inline">Download</span>
            </button>
          </div>
        </div>
      </div>

      {/* Surah List Search */}
      <div className="px-6 py-3 bg-white/70 border-b border-amber-900/10">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Surah name, number, or translation..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-emerald-600 text-slate-800"
            />
          </div>
          <span className="text-xs text-slate-500 font-mono">
            Showing {filteredSurahs.length} of 114 Surahs
          </span>
        </div>
      </div>

      {/* Surah Cards Grid */}
      <div className="flex-1 overflow-y-auto p-6 custom-scroll">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filteredSurahs.map((surah) => {
            const isThisPlaying = activeSurahId === surah.id && isPlaying;
            const isThisSelected = activeSurahId === surah.id;

            return (
              <div
                key={surah.id}
                onClick={() => handlePlaySurah(surah.id)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between group ${
                  isThisSelected
                    ? "bg-emerald-50/90 border-emerald-600/50 shadow-xs"
                    : "bg-white hover:bg-emerald-50/30 border-slate-200/80 hover:border-emerald-300/80 shadow-2xs"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100/70 border border-emerald-200 flex items-center justify-center font-bold text-xs text-emerald-800">
                    {surah.id}
                  </div>
                  <div className="text-right">
                    <span className="font-arabic text-lg text-emerald-950 font-semibold block leading-tight">
                      {surah.name_arabic}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono uppercase">
                      {surah.revelation_place}
                    </span>
                  </div>
                </div>

                <div className="my-2.5">
                  <h4 className="text-sm font-semibold text-slate-800 group-hover:text-emerald-800 transition-colors">
                    {surah.name_english}
                  </h4>
                  <p className="text-xs text-slate-500 truncate">
                    {surah.name_translation}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                  <span>{surah.verses_count} Verses</span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownload(surah);
                      }}
                      className="p-1 hover:text-emerald-700 rounded transition-colors"
                      title="Download MP3"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center ${
                        isThisPlaying
                          ? "bg-emerald-700 text-white"
                          : "bg-slate-100 group-hover:bg-emerald-100 group-hover:text-emerald-800 text-slate-600"
                      }`}
                    >
                      {isThisPlaying ? (
                        <Pause className="w-3 h-3 fill-current" />
                      ) : (
                        <Play className="w-3 h-3 fill-current ml-0.5" />
                      )}
                    </div>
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
