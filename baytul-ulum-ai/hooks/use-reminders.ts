"use client";

import { create } from "zustand";
import {
  isNotificationSupported,
  getNotificationPermission,
  requestNotificationPermission,
  showPrayerNotification,
  showAdhkarNotification,
  scheduleDailyNotification,
} from "@/lib/notification-service";
import { useEffect, useRef } from "react";

const STORAGE_KEY = "baytul-ulum-reminders";

interface StoredPrefs {
  enabled: boolean;
  prayerNotifications: boolean;
  morningAdhkar: boolean;
  eveningAdhkar: boolean;
}

function loadPrefs(): StoredPrefs {
  if (typeof window === "undefined") {
    return { enabled: false, prayerNotifications: true, morningAdhkar: true, eveningAdhkar: true };
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return { enabled: false, prayerNotifications: true, morningAdhkar: true, eveningAdhkar: true };
}

function savePrefs(prefs: StoredPrefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {}
}

interface RemindersState extends StoredPrefs {
  permissionStatus: NotificationPermission | "unsupported" | "prompt";
  toggleEnabled: () => Promise<void>;
  togglePrayerNotifications: () => void;
  toggleMorningAdhkar: () => void;
  toggleEveningAdhkar: () => void;
  refreshPermissionStatus: () => void;
}

export const useRemindersStore = create<RemindersState>((set, get) => {
  const initial = loadPrefs();

  const getPermission = (): NotificationPermission | "unsupported" | "prompt" => {
    if (!isNotificationSupported()) return "unsupported";
    const p = getNotificationPermission();
    if (p === "default") return "prompt";
    return p || "unsupported";
  };

  return {
    ...initial,
    permissionStatus: getPermission(),

    toggleEnabled: async () => {
      const current = get();
      if (!current.enabled) {
        const granted = await requestNotificationPermission();
        if (!granted) {
          set({ permissionStatus: "denied" });
          return;
        }
        set({ enabled: true, permissionStatus: "granted" });
      } else {
        set({ enabled: false });
      }
      savePrefs({ ...get(), enabled: get().enabled });
    },

    togglePrayerNotifications: () => {
      set((s) => {
        const next = !s.prayerNotifications;
        savePrefs({ ...loadPrefs(), prayerNotifications: next });
        return { prayerNotifications: next };
      });
    },

    toggleMorningAdhkar: () => {
      set((s) => {
        const next = !s.morningAdhkar;
        savePrefs({ ...loadPrefs(), morningAdhkar: next });
        return { morningAdhkar: next };
      });
    },

    toggleEveningAdhkar: () => {
      set((s) => {
        const next = !s.eveningAdhkar;
        savePrefs({ ...loadPrefs(), eveningAdhkar: next });
        return { eveningAdhkar: next };
      });
    },

    refreshPermissionStatus: () => {
      set({ permissionStatus: getPermission() });
    },
  };
});

export function useNotificationScheduler(
  timings: Record<string, string> | null
) {
  const {
    enabled,
    prayerNotifications,
    morningAdhkar,
    eveningAdhkar,
  } = useRemindersStore();
  const cleanupsRef = useRef<(() => void)[]>([]);

  useEffect(() => {
    if (!enabled || !timings) return;

    const cleanups: (() => void)[] = [];

    if (prayerNotifications) {
      const prayers = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
      for (const name of prayers) {
        const t = timings[name];
        if (!t) continue;
        const cleanup = scheduleDailyNotification(t, () => {
          showPrayerNotification(name, t);
        });
        cleanups.push(cleanup);
      }
    }

    if (morningAdhkar && timings.Fajr) {
      const fajrTime = timings.Fajr;
      const [h, m] = fajrTime.replace(/\s*\(.*\)/, "").trim().split(":").map(Number);
      const totalMinutes = h * 60 + m + 15;
      const notifyH = Math.floor(totalMinutes / 60);
      const notifyM = totalMinutes % 60;
      const adhkarTimeStr = `${notifyH.toString().padStart(2, "0")}:${notifyM.toString().padStart(2, "0")}`;

      const cleanup = scheduleDailyNotification(adhkarTimeStr, () => {
        showAdhkarNotification("morning");
      });
      cleanups.push(cleanup);
    }

    if (eveningAdhkar && timings.Maghrib) {
      const maghribTime = timings.Maghrib;
      const [h, m] = maghribTime.replace(/\s*\(.*\)/, "").trim().split(":").map(Number);
      const totalMinutes = h * 60 + m - 30;
      const notifyH = Math.floor(((totalMinutes % 1440) + 1440) % 1440 / 60);
      const notifyM = ((totalMinutes % 1440) + 1440) % 1440 % 60;
      const adhkarTimeStr = `${notifyH.toString().padStart(2, "0")}:${notifyM.toString().padStart(2, "0")}`;

      const cleanup = scheduleDailyNotification(adhkarTimeStr, () => {
        showAdhkarNotification("evening");
      });
      cleanups.push(cleanup);
    }

    cleanupsRef.current = cleanups;

    return () => {
      cleanups.forEach((fn) => fn());
      cleanupsRef.current = [];
    };
  }, [enabled, prayerNotifications, morningAdhkar, eveningAdhkar, timings]);
}
