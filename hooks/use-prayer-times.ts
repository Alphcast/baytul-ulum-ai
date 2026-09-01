import { useState, useEffect, useCallback } from "react";

export interface PrayerTimings {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Sunset: string;
  Maghrib: string;
  Isha: string;
  Imsak: string;
  Midnight: string;
  Firstthird: string;
  Lastthird: string;
}

export interface PrayerData {
  timings: PrayerTimings | null;
  locationName: string;
  hijriDate: string;
  nextPrayer: { name: string; time: string; timeLeft: string } | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export default function usePrayerTimes(): PrayerData {
  const [timings, setTimings] = useState<PrayerTimings | null>(null);
  const [locationName, setLocationName] = useState<string>("Makkah, Saudi Arabia");
  const [hijriDate, setHijriDate] = useState<string>("");
  const [nextPrayer, setNextPrayer] = useState<{ name: string; time: string; timeLeft: string } | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const calculateNextPrayer = useCallback((t: PrayerTimings) => {
    const prayers: Array<{ name: string; timeStr: string }> = [
      { name: "Fajr", timeStr: t.Fajr },
      { name: "Sunrise", timeStr: t.Sunrise },
      { name: "Dhuhr", timeStr: t.Dhuhr },
      { name: "Asr", timeStr: t.Asr },
      { name: "Maghrib", timeStr: t.Maghrib },
      { name: "Isha", timeStr: t.Isha },
    ];

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    let foundNext: { name: string; time: string; timeLeft: string } | null = null;

    for (const prayer of prayers) {
      const [hStr, mStr] = prayer.timeStr.split(" ")[0].split(":");
      const pMinutes = parseInt(hStr, 10) * 60 + parseInt(mStr, 10);

      if (pMinutes > currentMinutes) {
        const diff = pMinutes - currentMinutes;
        const diffHours = Math.floor(diff / 60);
        const diffMins = diff % 60;
        const timeLeft = diffHours > 0 ? `${diffHours}h ${diffMins}m` : `${diffMins}m`;
        foundNext = { name: prayer.name, time: prayer.timeStr.split(" ")[0], timeLeft };
        break;
      }
    }

    if (!foundNext && prayers.length > 0) {
      // Next prayer is Fajr tomorrow
      const [hStr, mStr] = prayers[0].timeStr.split(" ")[0].split(":");
      const fajrMinutes = parseInt(hStr, 10) * 60 + parseInt(mStr, 10);
      const diff = 24 * 60 - currentMinutes + fajrMinutes;
      const diffHours = Math.floor(diff / 60);
      const diffMins = diff % 60;
      foundNext = {
        name: "Fajr (Tomorrow)",
        time: prayers[0].timeStr.split(" ")[0],
        timeLeft: `${diffHours}h ${diffMins}m`,
      };
    }

    setNextPrayer(foundNext);
  }, []);

  const fetchTimes = useCallback(async () => {
    setLoading(true);
    setError(null);

    let lat = 21.4225;
    let lng = 39.8262;
    let loc = "Makkah (Default)";

    if (typeof window !== "undefined" && "geolocation" in navigator) {
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 4000 });
        });
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
        loc = `Local (${lat.toFixed(2)}°, ${lng.toFixed(2)}°)`;
      } catch {
        // use default Makkah
      }
    }

    try {
      const res = await fetch(`/api/prayer-times?lat=${lat}&lng=${lng}`);
      if (!res.ok) throw new Error("Failed to fetch prayer times");
      const data = await res.json();

      if (data.data?.timings) {
        const t = data.data.timings;
        setTimings(t);
        calculateNextPrayer(t);
        if (data.data?.date?.hijri) {
          const h = data.data.date.hijri;
          setHijriDate(`${h.day} ${h.month?.en || ""} ${h.year} AH`);
        }
        setLocationName(data.location || loc);
      }
    } catch {
      // Fallback sensible timings
      const fallback: PrayerTimings = {
        Fajr: "05:15",
        Sunrise: "06:35",
        Dhuhr: "12:30",
        Asr: "15:45",
        Sunset: "18:25",
        Maghrib: "18:25",
        Isha: "19:45",
        Imsak: "05:05",
        Midnight: "00:30",
        Firstthird: "22:30",
        Lastthird: "02:30",
      };
      setTimings(fallback);
      calculateNextPrayer(fallback);
      setHijriDate("1447 AH");
      setLocationName(loc);
    } finally {
      setLoading(false);
    }
  }, [calculateNextPrayer]);

  useEffect(() => {
    fetchTimes();
    const interval = setInterval(() => {
      if (timings) calculateNextPrayer(timings);
    }, 60000);
    return () => clearInterval(interval);
  }, [fetchTimes, timings, calculateNextPrayer]);

  return {
    timings,
    locationName,
    hijriDate,
    nextPrayer,
    loading,
    error,
    refetch: fetchTimes,
  };
}
