"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-[#fdfaf4] text-slate-800 flex items-center justify-center min-h-screen p-6">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold mb-3">Application Error</h2>
          <p className="text-sm text-slate-600 mb-6">
            {error?.message || "A critical error occurred."}
          </p>
          <button
            onClick={() => reset()}
            className="px-4 py-2 bg-emerald-800 text-white rounded-md text-sm font-medium hover:bg-emerald-700 transition-colors"
          >
            Refresh application
          </button>
        </div>
      </body>
    </html>
  );
}
