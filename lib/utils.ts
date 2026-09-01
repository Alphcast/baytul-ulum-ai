import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTime(timeStr?: string): string {
  if (!timeStr) return "--:--";
  return timeStr;
}

export function formatArabicNumber(num: number): string {
  const arabicDigits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  return num
    .toString()
    .split("")
    .map((d) => (/\d/.test(d) ? arabicDigits[parseInt(d, 10)] : d))
    .join("");
}
