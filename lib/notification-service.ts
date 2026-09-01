export class NotificationService {
  static async requestPermission(): Promise<boolean> {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return false;
    }
    if (Notification.permission === "granted") {
      return true;
    }
    if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      return permission === "granted";
    }
    return false;
  }

  static sendNotification(title: string, options?: NotificationOptions) {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return;
    }
    if (Notification.permission === "granted") {
      try {
        new Notification(title, {
          icon: "/favicon.svg",
          badge: "/favicon.svg",
          ...options,
        });
      } catch (err) {
        console.warn("Notification error:", err);
      }
    }
  }
}
