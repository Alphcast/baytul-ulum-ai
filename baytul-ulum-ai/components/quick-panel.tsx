"use client";

import { useState, useCallback, useEffect } from "react";
import usePrayerTimes from "@/hooks/use-prayer-times";

interface QuickPanelProps {
  onSendSuggestion: (text: string) => void;
}

const TOTAL_QURAN_AYAHS = 6236;

function getAyahNumberForToday(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / 86400000);
  return ((dayOfYear - 1) % TOTAL_QURAN_AYAHS) + 1;
}

const CALC_METHODS = [
  { id: 0, name: "Jafari (Shia)" },
  { id: 1, name: "Karachi" },
  { id: 2, name: "ISNA" },
  { id: 3, name: "Muslim World League" },
  { id: 4, name: "Umm Al-Qura" },
  { id: 5, name: "Egyptian" },
  { id: 7, name: "Tehran" },
  { id: 8, name: "Gulf Region" },
  { id: 9, name: "Kuwait" },
  { id: 10, name: "Qatar" },
  { id: 11, name: "Singapore" },
  { id: 17, name: "JAKIM (Malaysia)" },
  { id: 20, name: "KEMENAG (Indonesia)" },
];

export default function QuickPanel({ onSendSuggestion }: QuickPanelProps) {
  const {
    timings,
    location,
    loading,
    error,
    countdown,
    hijriDate,
    nextPrayer,
    calcMethod,
    setCalcMethod,
    fetchPrayerTimesByCity,
    changeLocation,
    detectLocation,
    PRAYERS,
    PRAYER_LABELS,
    PRAYER_ICONS,
    formatPrayerTime,
  } = usePrayerTimes();

  const [ayahArabic, setAyahArabic] = useState("");
  const [ayahEnglish, setAyahEnglish] = useState("");
  const [ayahRef, setAyahRef] = useState("");
  const [ayahLoading, setAyahLoading] = useState(true);
  const [citySearch, setCitySearch] = useState("");
  const [countrySearch, setCountrySearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showMethodPicker, setShowMethodPicker] = useState(false);

  const fetchDailyAyah = useCallback(async () => {
    try {
      setAyahLoading(true);
      const ayahNum = getAyahNumberForToday();
      const res = await fetch(
        `https://api.alquran.cloud/v1/ayah/${ayahNum}/editions/quran-uthmani,en.sahih`
      );
      if (!res.ok) throw new Error("Failed to fetch ayah");

      const json = await res.json();
      if (json.code !== 200) throw new Error("Invalid ayah response");

      const arabicAyah = json.data[0].ayahs[0];
      const englishAyah = json.data[1].ayahs[0];

      setAyahArabic(arabicAyah.text);
      setAyahEnglish(englishAyah.text);
      setAyahRef(`Ayah ${ayahNum} (${arabicAyah.number})`);
      setAyahLoading(false);
    } catch {
      setAyahArabic("وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا");
      setAyahEnglish("And whoever fears Allah — He will make for him a way out.");
      setAyahRef("Surah At-Talaq 65:2");
      setAyahLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDailyAyah();
  }, [fetchDailyAyah]);

  const handleCitySearch = useCallback(() => {
    if (citySearch.trim() && countrySearch.trim()) {
      fetchPrayerTimesByCity(citySearch.trim(), countrySearch.trim());
      setShowSearch(false);
      setCitySearch("");
      setCountrySearch("");
    }
  }, [citySearch, countrySearch, fetchPrayerTimesByCity]);

  const handleUseMyLocation = useCallback(() => {
    detectLocation();
    setShowSearch(false);
  }, [detectLocation]);

  const handleMethodChange = useCallback(
    (methodId: number) => {
      setCalcMethod(methodId);
      if (location) {
        fetchPrayerTimesByCity(
          location.city,
          location.country
        );
      }
      setShowMethodPicker(false);
    },
    [location, setCalcMethod, fetchPrayerTimesByCity]
  );

  const locationDisplay = location
    ? `${location.city}, ${location.country}`
    : "";

  return (
    <aside className="quick-panel">
      <div className="panel-title">Daily Verse</div>
      <div className="daily-ayah">
        <div className="label">📖 Ayah of the Day</div>
        {ayahLoading ? (
          <div className="prayer-loading">
            <div className="typing-dots">
              <span /><span /><span />
            </div>
          </div>
        ) : (
          <>
            <div className="ayah-arabic">{ayahArabic}</div>
            <div className="ayah-trans">&quot;{ayahEnglish}&quot;</div>
            <div className="ayah-ref">{ayahRef}</div>
          </>
        )}
      </div>

      <div className="panel-title" style={{ marginTop: 4 }}>
        Prayer Times
        <button
          className="location-settings-btn"
          onClick={() => setShowSearch(!showSearch)}
          title="Change location"
        >
          📍
        </button>
      </div>

      {showSearch && (
        <div className="location-search-panel">
          <button
            className="location-use-my-btn"
            onClick={handleUseMyLocation}
          >
            📡 Use My Location
          </button>
          <div className="location-search-divider">or enter manually</div>
          <input
            type="text"
            className="location-input"
            placeholder="City (e.g. Lagos)"
            value={citySearch}
            onChange={(e) => setCitySearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCitySearch()}
          />
          <input
            type="text"
            className="location-input"
            placeholder="Country (e.g. NG)"
            value={countrySearch}
            onChange={(e) => setCountrySearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCitySearch()}
          />
          <button
            className="location-search-btn"
            onClick={handleCitySearch}
            disabled={!citySearch.trim() || !countrySearch.trim()}
          >
            Search
          </button>
        </div>
      )}

      {locationDisplay && (
        <div className="hijri-date-badge">
          {locationDisplay}
        </div>
      )}
      {hijriDate && (
        <div className="hijri-date-badge">{hijriDate}</div>
      )}

      <div className="method-picker-row">
        <button
          className="method-picker-btn"
          onClick={() => setShowMethodPicker(!showMethodPicker)}
        >
          ⚙️ {CALC_METHODS.find((m) => m.id === calcMethod)?.name || "Method"}
        </button>
      </div>

      {showMethodPicker && (
        <div className="method-dropdown">
          {CALC_METHODS.map((m) => (
            <button
              key={m.id}
              className={`method-option${m.id === calcMethod ? " active" : ""}`}
              onClick={() => handleMethodChange(m.id)}
            >
              {m.name}
            </button>
          ))}
        </div>
      )}

      <div className="bg-slate-50 border border-slate-100 rounded-md p-3 mb-4">
        {loading ? (
          <div className="prayer-loading">
            <div className="typing-dots">
              <span /><span /><span />
            </div>
            <div className="prayer-loading-text">Loading prayer times...</div>
          </div>
        ) : error ? (
          <div className="prayer-error">
            <div className="prayer-error-text">{error}</div>
            <button
              className="prayer-retry-btn"
              onClick={handleUseMyLocation}
            >
              Retry with Location
            </button>
          </div>
        ) : timings ? (
          <>
            {PRAYERS.map((name) => {
              const isNext = name === nextPrayer;
              return (
                <div key={name} className={`prayer-row${isNext ? " next" : ""}`}>
                  <span className="prayer-name">
                    {PRAYER_ICONS[name]} {PRAYER_LABELS[name]}
                    {isNext && countdown && (
                      <span className="countdown-badge">{countdown}</span>
                    )}
                  </span>
                  <span className="prayer-time">
                    {formatPrayerTime(timings[name])}
                  </span>
                </div>
              );
            })}
            {nextPrayer && (
              <div className="next-prayer-banner">
                ⏰ Next: {PRAYER_LABELS[nextPrayer]} in {countdown}
              </div>
            )}
          </>
        ) : null}
      </div>

      <div className="panel-title">Quick Topics</div>
      <div
        className="panel-card"
        onClick={() => onSendSuggestion("Explain the 99 Names of Allah (Asma ul Husna)")}
      >
        <div className="panel-card-title">99 Names of Allah</div>
        <div className="panel-card-sub">Asma ul Husna</div>
      </div>
      <div
        className="panel-card"
        onClick={() => onSendSuggestion("What are the five pillars of Islam?")}
      >
        <div className="panel-card-title">Five Pillars of Islam</div>
        <div className="panel-card-sub">Foundational obligations</div>
      </div>
      <div
        className="panel-card"
        onClick={() => onSendSuggestion("Explain the Islamic calendar and important dates")}
      >
        <div className="panel-card-title">Islamic Calendar</div>
        <div className="panel-card-sub">Hijri months & events</div>
      </div>
      <div
        className="panel-card"
        onClick={() => onSendSuggestion("What is the significance of Friday (Jummah) in Islam?")}
      >
        <div className="panel-card-title">Virtues of Jummah</div>
        <div className="panel-card-sub">Friday blessings</div>
      </div>
    </aside>
  );
}
