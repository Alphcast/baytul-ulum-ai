"use client";

import { useState } from "react";
import { X, Bell, Check, Clock, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  ReminderConfig,
  getStoredReminders,
  saveStoredReminders,
} from "@/hooks/use-reminders";
import { NotificationService } from "@/lib/notification-service";
import type { PrayerTimings } from "@/hooks/use-prayer-times";

interface RemindersModalProps {
  isOpen: boolean;
  onClose: () => void;
  prayerTimings: PrayerTimings | Record<string, string> | null;
}

export default function RemindersModal({
  isOpen,
  onClose,
  prayerTimings,
}: RemindersModalProps) {
  const [config, setConfig] = useState<ReminderConfig>(getStoredReminders());

  if (!isOpen) return null;

  const handleToggle = (key: keyof ReminderConfig) => {
    const updated = { ...config, [key]: !config[key] };
    setConfig(updated);
    saveStoredReminders(updated);
  };

  const handleTimeChange = (key: "adhkarTimeMorning" | "adhkarTimeEvening", val: string) => {
    const updated = { ...config, [key]: val };
    setConfig(updated);
    saveStoredReminders(updated);
  };

  const handleRequestPermission = async () => {
    const granted = await NotificationService.requestPermission();
    if (granted) {
      toast.success("Desktop notifications enabled for prayers and adhkar!");
      NotificationService.sendNotification("🔔 Reminders Activated", {
        body: "You will receive notifications for prayer times and morning/evening adhkar.",
      });
    } else {
      toast.error("Notification permission was denied or is unsupported.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-emerald-950 text-white">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-base">Prayer &amp; Adhkar Reminders</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-emerald-800 text-emerald-200 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto custom-scroll">
          {/* Enable Notifications Permission Banner */}
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200/80 flex items-start gap-3">
            <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs">
              <h4 className="font-bold text-amber-900 mb-1">
                Enable System Notifications
              </h4>
              <p className="text-amber-800/80 mb-3 leading-relaxed">
                Allow browser alerts to receive accurate Adhan cues and daily Adhkar reminders even when this tab is in the background.
              </p>
              <button
                onClick={handleRequestPermission}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium transition-colors"
              >
                Enable Notifications
              </button>
            </div>
          </div>

          {/* Daily Prayers Toggles */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Daily Fard Prayers (مواقيت الصلاة)
            </h4>
            <div className="space-y-2">
              {[
                { key: "fajr" as const, name: "Fajr (الفجر)", time: prayerTimings?.Fajr },
                { key: "dhuhr" as const, name: "Dhuhr (الظهر)", time: prayerTimings?.Dhuhr },
                { key: "asr" as const, name: "Asr (العصر)", time: prayerTimings?.Asr },
                { key: "maghrib" as const, name: "Maghrib (المغرب)", time: prayerTimings?.Maghrib },
                { key: "isha" as const, name: "Isha (العشاء)", time: prayerTimings?.Isha },
              ].map((p) => (
                <label
                  key={p.key}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={config[p.key]}
                      onChange={() => handleToggle(p.key)}
                      className="w-4 h-4 accent-emerald-700 rounded cursor-pointer"
                    />
                    <span className="text-sm font-medium text-slate-800">{p.name}</span>
                  </div>
                  <span className="text-xs font-mono text-emerald-800 font-semibold">
                    {p.time || "--:--"}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Adhkar Reminders */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Daily Sunnah Adhkar (الأذكار)
            </h4>
            <div className="space-y-3">
              <div className="p-3 rounded-xl border border-slate-100 flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.morningAdhkar}
                    onChange={() => handleToggle("morningAdhkar")}
                    className="w-4 h-4 accent-emerald-700 rounded cursor-pointer"
                  />
                  <span className="text-sm font-medium text-slate-800">
                    Morning Adhkar
                  </span>
                </label>
                <input
                  type="time"
                  value={config.adhkarTimeMorning}
                  onChange={(e) => handleTimeChange("adhkarTimeMorning", e.target.value)}
                  className="text-xs bg-slate-50 border border-slate-200 rounded px-2 py-1"
                />
              </div>

              <div className="p-3 rounded-xl border border-slate-100 flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.eveningAdhkar}
                    onChange={() => handleToggle("eveningAdhkar")}
                    className="w-4 h-4 accent-emerald-700 rounded cursor-pointer"
                  />
                  <span className="text-sm font-medium text-slate-800">
                    Evening Adhkar
                  </span>
                </label>
                <input
                  type="time"
                  value={config.adhkarTimeEvening}
                  onChange={(e) => handleTimeChange("adhkarTimeEvening", e.target.value)}
                  className="text-xs bg-slate-50 border border-slate-200 rounded px-2 py-1"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors"
          >
            Save &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
}
