export function isNotificationSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function getNotificationPermission(): NotificationPermission | null {
  if (!isNotificationSupported()) return null;
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!isNotificationSupported()) return false;

  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;

  const result = await Notification.requestPermission();
  return result === "granted";
}

export function showNotification(title: string, options?: NotificationOptions): void {
  if (!isNotificationSupported()) return;
  if (Notification.permission !== "granted") return;

  try {
    new Notification(title, {
      icon: "/favicon.svg",
      badge: "/favicon.svg",
      ...options,
    });
  } catch {
    // silently fail
  }
}

export function showPrayerNotification(prayerName: string, timeStr: string): void {
  showNotification(`🕌 Time for ${prayerName}`, {
    body: `The time for ${prayerName} prayer has begun (${timeStr}).`,
    tag: `prayer-${prayerName}`,
  });
}

export function showAdhkarNotification(type: "morning" | "evening"): void {
  const label = type === "morning" ? "🌅 Morning Adhkar" : "🌇 Evening Adhkar";
  const body =
    type === "morning"
      ? "Start your day with the remembrance of Allah. Recite the morning adhkar."
      : "The evening has come — remember Allah with the evening adhkar.";

  showNotification(label, {
    body,
    tag: `adhkar-${type}`,
  });
}

interface ParsedTime {
  h: number;
  m: number;
}

function parseTime(timeStr: string): ParsedTime {
  const clean = timeStr.replace(/\s*\(.*\)/, "").trim();
  const [h, m] = clean.split(":").map(Number);
  return { h, m };
}

function msUntil(target: ParsedTime): number {
  const now = new Date();
  const targetDate = new Date(now);
  targetDate.setHours(target.h, target.m, 0, 0);

  if (targetDate <= now) {
    targetDate.setDate(targetDate.getDate() + 1);
  }

  return targetDate.getTime() - now.getTime();
}

export function scheduleNotificationAt(
  timeStr: string,
  callback: () => void
): { id: ReturnType<typeof setTimeout>; timeUntilMs: number } {
  const { h, m } = parseTime(timeStr);
  const delay = msUntil({ h, m });
  const id = setTimeout(callback, delay);
  return { id, timeUntilMs: delay };
}

export function scheduleDailyNotification(
  timeStr: string,
  callback: () => void
): () => void {
  let timeoutId: ReturnType<typeof setTimeout>;

  const schedule = () => {
    const { h, m } = parseTime(timeStr);
    const delay = msUntil({ h, m });
    timeoutId = setTimeout(() => {
      callback();
      schedule();
    }, delay);
  };

  schedule();

  return () => {
    if (timeoutId) clearTimeout(timeoutId);
  };
}

export function schedulePrayerNotifications(
  timings: Record<string, string>,
  enabledPrayers: string[],
  onNotify: (prayerName: string, timeStr: string) => void
): () => void {
  const cleanups: (() => void)[] = [];

  for (const prayerName of enabledPrayers) {
    const timeStr = timings[prayerName];
    if (!timeStr) continue;

    const cleanup = scheduleDailyNotification(timeStr, () => {
      onNotify(prayerName, timeStr);
    });

    cleanups.push(cleanup);
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
