import { useEffect } from "react";
import { NotificationService } from "@/lib/notification-service";
import type { PrayerTimings } from "@/hooks/use-prayer-times";

export interface ReminderConfig {
  fajr: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
  morningAdhkar: boolean;
  eveningAdhkar: boolean;
  adhkarTimeMorning: string;
  adhkarTimeEvening: string;
}

export const DEFAULT_REMINDER_CONFIG: ReminderConfig = {
  fajr: true,
  dhuhr: true,
  asr: true,
  maghrib: true,
  isha: true,
  morningAdhkar: true,
  eveningAdhkar: true,
  adhkarTimeMorning: "07:00",
  adhkarTimeEvening: "17:30",
};

export function getStoredReminders(): ReminderConfig {
  if (typeof window === "undefined") return DEFAULT_REMINDER_CONFIG;
  try {
    const raw = localStorage.getItem("baytul_ulum_reminders");
    return raw ? JSON.parse(raw) : DEFAULT_REMINDER_CONFIG;
  } catch {
    return DEFAULT_REMINDER_CONFIG;
  }
}

export function saveStoredReminders(config: ReminderConfig) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("baytul_ulum_reminders", JSON.stringify(config));
  } catch {
    // ignore
  }
}

export function useNotificationScheduler(timings: PrayerTimings | Record<string, string> | null) {
  useEffect(() => {
    if (!timings) return;

    const interval = setInterval(() => {
      const config = getStoredReminders();
      const now = new Date();
      const currentH = String(now.getHours()).padStart(2, "0");
      const currentM = String(now.getMinutes()).padStart(2, "0");
      const currentTime = `${currentH}:${currentM}`;

      const t = timings as unknown as Record<string, string>;
      const prayers = [
        { key: "fajr" as const, name: "Fajr", time: t.Fajr?.split(" ")[0] },
        { key: "dhuhr" as const, name: "Dhuhr", time: t.Dhuhr?.split(" ")[0] },
        { key: "asr" as const, name: "Asr", time: t.Asr?.split(" ")[0] },
        { key: "maghrib" as const, name: "Maghrib", time: t.Maghrib?.split(" ")[0] },
        { key: "isha" as const, name: "Isha", time: t.Isha?.split(" ")[0] },
      ];

      for (const p of prayers) {
        if (config[p.key] && p.time === currentTime && now.getSeconds() < 10) {
          NotificationService.sendNotification(`🕌 Prayer Time: ${p.name}`, {
            body: `It is now time for ${p.name} prayer. Come to prayer, come to success!`,
          });
        }
      }

      if (config.morningAdhkar && config.adhkarTimeMorning === currentTime && now.getSeconds() < 10) {
        NotificationService.sendNotification("🌅 Morning Adhkar Reminder", {
          body: "Begin your day with the remembrance of Allah. Recite your morning supplications.",
        });
      }

      if (config.eveningAdhkar && config.adhkarTimeEvening === currentTime && now.getSeconds() < 10) {
        NotificationService.sendNotification("🌇 Evening Adhkar Reminder", {
          body: "Protect your evening with the prescribed adhkar and remembrance of Allah.",
        });
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [timings]);
}
