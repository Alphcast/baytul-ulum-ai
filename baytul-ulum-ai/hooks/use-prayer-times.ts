"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface PrayerTimings {
  Imsak: string;
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
  Sunset: string;
  Midnight: string;
}

interface HijriDate {
  date: string;
  day: string;
  month: { number: number; en: string; ar: string };
  year: string;
  holidays: string[];
}

interface AlAdhanResponse {
  code: number;
  status: string;
  data: {
    timings: PrayerTimings;
    date: {
      readable: string;
      hijri: HijriDate;
      gregorian: {
        date: string;
        day: string;
        month: { number: number; en: string };
        year: string;
      };
    };
    meta: {
      latitude: number;
      longitude: number;
      timezone: string;
      method: { id: number; name: string };
    };
  };
}

interface GeoLocation {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
}

const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
type PrayerName = (typeof PRAYERS)[number];

const PRAYER_LABELS: Record<PrayerName, string> = {
  Fajr: "Fajr",
  Dhuhr: "Dhuhr",
  Asr: "Asr",
  Maghrib: "Maghrib",
  Isha: "Isha",
};

const PRAYER_ICONS: Record<PrayerName, string> = {
  Fajr: "🌅",
  Dhuhr: "☀️",
  Asr: "🌤️",
  Maghrib: "🌇",
  Isha: "🌙",
};

function parseTime(timeStr: string): { h: number; m: number } {
  const clean = timeStr.replace(/\s*\(.*\)/, "").trim();
  const [h, m] = clean.split(":").map(Number);
  return { h, m };
}

function formatPrayerTime(timeStr: string): string {
  const { h, m } = parseTime(timeStr);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${m.toString().padStart(2, "0")} ${period}`;
}

function getNextPrayerName(timings: PrayerTimings): PrayerName {
  const now = new Date();
  for (const name of PRAYERS) {
    const { h, m } = parseTime(timings[name]);
    const prayerDate = new Date(now);
    prayerDate.setHours(h, m, 0, 0);
    if (prayerDate > now) return name;
  }
  return "Fajr";
}

function getCountdown(timings: PrayerTimings): string {
  const now = new Date();
  const nextName = getNextPrayerName(timings);
  const { h, m } = parseTime(timings[nextName]);
  const target = new Date(now);
  target.setHours(h, m, 0, 0);
  if (target <= now) target.setDate(target.getDate() + 1);
  const diff = target.getTime() - now.getTime();
  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export default function usePrayerTimes() {
  const [timings, setTimings] = useState<PrayerTimings | null>(null);
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState("");
  const [hijriDate, setHijriDate] = useState("");
  const [nextPrayer, setNextPrayer] = useState<PrayerName | null>(null);
  const [calcMethod, setCalcMethod] = useState<number>(2);
  const countdownRef = useRef<ReturnType<typeof setInterval>>(null);

  const fetchPrayerTimes = useCallback(
    async (lat: number, lng: number, method?: number) => {
      try {
        setLoading(true);
        setError(null);

        const m = method ?? calcMethod;
        const res = await fetch(`/api/prayer-times?lat=${lat}&lng=${lng}&method=${m}`);
        if (!res.ok) throw new Error("Failed to fetch prayer times");

        const data: AlAdhanResponse = await res.json();
        if (data.code !== 200) throw new Error("Invalid API response");

        setTimings(data.data.timings);
        setHijriDate(
          `${data.data.date.hijri.day} ${data.data.date.hijri.month.en} ${data.data.date.hijri.year} AH`
        );
        setNextPrayer(getNextPrayerName(data.data.timings));
        setLoading(false);
        setError(null);
      } catch {
        setError("Could not load prayer times");
        setLoading(false);
      }
    },
    [calcMethod]
  );

  const fetchPrayerTimesByCity = useCallback(
    async (city: string, country: string, state?: string) => {
      try {
        setLoading(true);
        setError(null);

        const m = calcMethod;
        let url = `/api/prayer-times?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${m}`;
        if (state) url += `&state=${encodeURIComponent(state)}`;

        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to fetch prayer times for this city");

        const data: AlAdhanResponse = await res.json();
        if (data.code !== 200) throw new Error("Invalid API response");

        setTimings(data.data.timings);
        setHijriDate(
          `${data.data.date.hijri.day} ${data.data.date.hijri.month.en} ${data.data.date.hijri.year} AH`
        );
        setLocation({
          latitude: data.data.meta.latitude,
          longitude: data.data.meta.longitude,
          city,
          country,
        });
        setNextPrayer(getNextPrayerName(data.data.timings));
        setLoading(false);
        setError(null);
      } catch {
        setError("Could not load prayer times for this city");
        setLoading(false);
      }
    },
    [calcMethod]
  );

  const reverseGeocode = async (lat: number, lng: number): Promise<GeoLocation> => {
    try {
      const res = await fetch(
        `/api/prayer-times?geocode=true&lat=${lat}&lng=${lng}`
      );
      if (!res.ok) throw new Error("Geocode failed");
      const data = await res.json();
      return {
        latitude: data.latitude,
        longitude: data.longitude,
        city: data.city,
        country: data.country,
      };
    } catch {
      return { latitude: lat, longitude: lng, city: "Unknown", country: "Unknown" };
    }
  };

  const detectLocation = useCallback(async () => {
    setLoading(true);

    const fallbackCoords = async () => {
      const geo = await reverseGeocode(21.4225, 39.8262);
      setLocation(geo);
      await fetchPrayerTimes(21.4225, 39.8262);
    };

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude: lat, longitude: lng } = pos.coords;
          const geo = await reverseGeocode(lat, lng);
          setLocation(geo);
          await fetchPrayerTimes(lat, lng);
        },
        async () => {
          try {
            const res = await fetch("/api/prayer-times?ipgeo=true");
            if (res.ok) {
              const ipData = await res.json();
              const geo = await reverseGeocode(ipData.latitude, ipData.longitude);
              setLocation(geo);
              await fetchPrayerTimes(ipData.latitude, ipData.longitude);
            } else {
              await fallbackCoords();
            }
          } catch {
            await fallbackCoords();
          }
        },
        { timeout: 8000, maximumAge: 600000 }
      );
    } else {
      await fallbackCoords();
    }
  }, [fetchPrayerTimes]);

  const changeLocation = useCallback(
    async (lat: number, lng: number) => {
      const geo = await reverseGeocode(lat, lng);
      setLocation(geo);
      await fetchPrayerTimes(lat, lng);
    },
    [fetchPrayerTimes]
  );

  useEffect(() => {
    detectLocation();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!timings) return;

    const update = () => {
      setCountdown(getCountdown(timings));
      setNextPrayer(getNextPrayerName(timings));
    };

    update();
    countdownRef.current = setInterval(update, 1000);
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [timings]);

  return {
    timings,
    location,
    loading,
    error,
    countdown,
    hijriDate,
    nextPrayer,
    calcMethod,
    setCalcMethod,
    fetchPrayerTimes,
    fetchPrayerTimesByCity,
    changeLocation,
    detectLocation,
    PRAYERS,
    PRAYER_LABELS,
    PRAYER_ICONS,
    formatPrayerTime,
  };
}
