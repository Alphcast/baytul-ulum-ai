"use client";

import { useRemindersStore } from "@/hooks/use-reminders";
import { Bell, BellOff, Clock, Sunrise, Sunset, Volume2, VolumeX } from "lucide-react";

interface RemindersModalProps {
  open: boolean;
  onClose: () => void;
  timings: Record<string, string> | null;
}

export default function RemindersModal({ open, onClose, timings }: RemindersModalProps) {
  const {
    enabled,
    prayerNotifications,
    morningAdhkar,
    eveningAdhkar,
    permissionStatus,
    toggleEnabled,
    togglePrayerNotifications,
    toggleMorningAdhkar,
    toggleEveningAdhkar,
    refreshPermissionStatus,
  } = useRemindersStore();

  if (!open) return null;

  const nextPrayerTime = timings
    ? (() => {
        const prayers = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
        const now = new Date();
        for (const name of prayers) {
          const t = timings[name];
          if (!t) continue;
          const clean = t.replace(/\s*\(.*\)/, "").trim();
          const [h, m] = clean.split(":").map(Number);
          const prayerDate = new Date(now);
          prayerDate.setHours(h, m, 0, 0);
          if (prayerDate > now) {
            const period = h >= 12 ? "PM" : "AM";
            const h12 = h % 12 || 12;
            return `${name} at ${h12}:${m.toString().padStart(2, "0")} ${period}`;
          }
        }
        return null;
      })()
    : null;

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && (refreshPermissionStatus(), onClose())}>
      <div className="modal">
        <h3>Daily Reminders</h3>
        <p>Get notified for prayer times and daily adhkar (morning & evening).</p>

        <div className="reminder-status-bar">
          {permissionStatus === "unsupported" ? (
            <span className="reminder-status unsupported">Notifications not supported in this browser</span>
          ) : permissionStatus === "denied" ? (
            <span className="reminder-status denied">Notifications blocked — enable in browser settings</span>
          ) : enabled ? (
            <span className="reminder-status active">Notifications are ON</span>
          ) : (
            <span className="reminder-status inactive">Notifications are OFF</span>
          )}
        </div>

        <div className="reminder-section">
          <div className="reminder-toggle-row" onClick={toggleEnabled}>
            <div className="reminder-toggle-icon">
              {enabled ? <Bell size={16} /> : <BellOff size={16} />}
            </div>
            <div className="reminder-toggle-text">
              <span className="reminder-toggle-label">Enable Reminders</span>
              <span className="reminder-toggle-desc">
                {permissionStatus === "granted"
                  ? "Receive browser notifications"
                  : "Allow notifications to receive reminders"}
              </span>
            </div>
            <div className={`reminder-switch${enabled ? " on" : ""}`}>
              <div className="reminder-switch-knob" />
            </div>
          </div>
        </div>

        <div className="reminder-section">
          <div className="reminder-section-title">Notifications</div>

          <div className={`reminder-toggle-row${!enabled ? " disabled" : ""}`} onClick={enabled ? togglePrayerNotifications : undefined}>
            <div className="reminder-toggle-icon">
              <Clock size={16} />
            </div>
            <div className="reminder-toggle-text">
              <span className="reminder-toggle-label">Prayer Times</span>
              <span className="reminder-toggle-desc">
                Notify before each of the 5 daily prayers
              </span>
            </div>
            <div className={`reminder-switch${prayerNotifications && enabled ? " on" : ""}`}>
              <div className="reminder-switch-knob" />
            </div>
          </div>

          <div className={`reminder-toggle-row${!enabled ? " disabled" : ""}`} onClick={enabled ? toggleMorningAdhkar : undefined}>
            <div className="reminder-toggle-icon">
              <Sunrise size={16} />
            </div>
            <div className="reminder-toggle-text">
              <span className="reminder-toggle-label">Morning Adhkar</span>
              <span className="reminder-toggle-desc">
                15 minutes after Fajr — start your day with remembrance
              </span>
            </div>
            <div className={`reminder-switch${morningAdhkar && enabled ? " on" : ""}`}>
              <div className="reminder-switch-knob" />
            </div>
          </div>

          <div className={`reminder-toggle-row${!enabled ? " disabled" : ""}`} onClick={enabled ? toggleEveningAdhkar : undefined}>
            <div className="reminder-toggle-icon">
              <Sunset size={16} />
            </div>
            <div className="reminder-toggle-text">
              <span className="reminder-toggle-label">Evening Adhkar</span>
              <span className="reminder-toggle-desc">
                30 minutes before Maghrib — end your day with dhikr
              </span>
            </div>
            <div className={`reminder-switch${eveningAdhkar && enabled ? " on" : ""}`}>
              <div className="reminder-switch-knob" />
            </div>
          </div>
        </div>

        {enabled && nextPrayerTime && (
          <div className="reminder-next-prayer">
            <Volume2 size={12} />
            Next notification: {nextPrayerTime}
          </div>
        )}

        <button className="modal-close" onClick={() => (refreshPermissionStatus(), onClose())}>
          Done
        </button>
      </div>
    </div>
  );
}
