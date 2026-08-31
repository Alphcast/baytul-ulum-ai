import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-slate-800 bg-[#fdfaf4] p-4 text-center">
      <h2 className="text-2xl font-bold mb-2">Page Not Found</h2>
      <p className="text-slate-600 mb-6">Could not find requested resource</p>
      <Link
        href="/"
        className="px-4 py-2 bg-emerald-800 text-white rounded-md text-sm hover:bg-emerald-700 transition-colors"
      >
        Return Home
      </Link>
    </div>
  );
}
