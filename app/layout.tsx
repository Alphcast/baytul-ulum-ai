import type { Metadata, Viewport } from "next";
import "./globals.css";
import Providers from "@/components/providers";

export const metadata: Metadata = {
  title: "Baytul' Ulum AI — House of Knowledge",
  description:
    "Your personal Islamic learning companion. Ask about the Qur'an, Hadith, Fiqh, Seerah, Arabic language, and more — grounded in authentic scholarship.",
  openGraph: {
    title: "Baytul' Ulum AI — House of Knowledge",
    description:
      "Your personal Islamic learning companion. Ask about the Qur'an, Hadith, Fiqh, Seerah, Arabic language, and more — grounded in authentic scholarship.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#064e3b",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400;1,700&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[#fdfaf4] text-slate-800 h-screen overflow-hidden flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
