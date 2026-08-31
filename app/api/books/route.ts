import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const GB_API_KEY = process.env.GOOGLE_BOOKS_API_KEY || "";

const GB_SUBJECT: Record<string, string> = {
  islam: "subject:religion/islam",
  quran: "quran",
  hadith: "hadith",
  fiqh: "fiqh+islamic+law",
  islamic_history: "subject:history/islam",
  islamic_philosophy: "islamic+philosophy",
  sufism: "sufism+tasawwuf",
  seerah: "seerah+prophet+muhammad",
};

const OL_USER_AGENT = "BaytulUlum/1.0 (library@baytululum.app)";

async function fetchGoogleBooks(q: string, subject: string, max: number, start: number) {
  if (!GB_API_KEY) return { items: [] };
  const query = q.trim() ? encodeURIComponent(q.trim()) : GB_SUBJECT[subject] || GB_SUBJECT.islam;
  const url = `https://www.googleapis.com/books/v1/volumes?q=${query}&maxResults=${max}&startIndex=${start}&key=${GB_API_KEY}`;
  const resp = await fetch(url, { headers: { "User-Agent": OL_USER_AGENT } });
  if (!resp.ok) return { items: [] };
  return resp.json();
}

async function fetchOpenLibrary(q: string, subject: string, max: number) {
  let url: string;
  if (q.trim()) {
    url = `https://openlibrary.org/search.json?q=${encodeURIComponent(q.trim())}&limit=${max}`;
  } else {
    url = `https://openlibrary.org/subjects/${subject}.json?limit=${max}`;
  }
  const resp = await fetch(url, { headers: { "User-Agent": OL_USER_AGENT } });
  if (!resp.ok) return { docs: [], works: [] };

  const data = await resp.json();

  if (q.trim()) {
    const docs = (data.docs || []).filter((b: any) => b.title && (b.ia || b.cover_i));
    return { source: "openlibrary_search", docs: docs.slice(0, max), works: [] };
  } else {
    const works = (data.works || []).map((w: any) => ({
      key: w.key,
      title: w.title,
      author_name: w.authors?.map((a: any) => a.name),
      first_publish_year: w.first_publish_year,
      cover_i: w.cover_id,
      ia: w.ia,
    })).filter((b: any) => b.title);
    return { source: "openlibrary_subject", docs: [], works: works.slice(0, max) };
  }
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || "";
  const subject = req.nextUrl.searchParams.get("subject") || "islam";
  const source = req.nextUrl.searchParams.get("source") || "all";
  const maxResults = Math.min(Number(req.nextUrl.searchParams.get("maxResults")) || 20, 40);

  try {
    if (source === "google") {
      const data = await fetchGoogleBooks(q, subject, maxResults, 0);
      return NextResponse.json({ source: "google", items: data.items || [] });
    }

    if (source === "openlibrary") {
      const data = await fetchOpenLibrary(q, subject, maxResults);
      return NextResponse.json({ source: "openlibrary", ...data });
    }

    const [gbData, olData] = await Promise.all([
      fetchGoogleBooks(q, subject, maxResults, 0),
      fetchOpenLibrary(q, subject, maxResults),
    ]);

    return NextResponse.json({
      source: "all",
      google: { items: gbData.items || [] },
      openlibrary: olData,
    });
  } catch (err) {
    console.error("Books API error:", err);
    return NextResponse.json({ error: "Failed to fetch books" }, { status: 502 });
  }
}
