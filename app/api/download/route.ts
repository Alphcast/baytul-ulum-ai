import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  const filename = req.nextUrl.searchParams.get("filename");

  if (!url) {
    return new NextResponse("Missing url parameter", { status: 400 });
  }

  if (
    !url.startsWith("https://archive.org/download/") &&
    !url.startsWith("https://books.google.com/") &&
    !url.startsWith("http://books.google.com/")
  ) {
    return new NextResponse("Invalid url", { status: 400 });
  }

  try {
    const resp = await fetch(url, {
      signal: AbortSignal.timeout(300_000),
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; BaytulUlumBot/1.0)",
        "Accept": "*/*",
      },
      redirect: "follow",
    });

    if (!resp.ok) {
      const errMsg = resp.status === 404
        ? "File not found"
        : `Remote server returned status ${resp.status}`;
      return new NextResponse(errMsg, { status: 502 });
    }

    const contentType =
      resp.headers.get("content-type") || "application/octet-stream";
    const contentLength = resp.headers.get("content-length");
    const body = resp.body;

    if (!body) {
      return new NextResponse("No response body", { status: 502 });
    }

    const safeFilename = filename
      ? filename.replace(/[^a-zA-Z0-9._\-\u0600-\u06FF ]/g, "_")
      : "download";

    const headers: Record<string, string> = {
      "Content-Disposition": `attachment; filename="${safeFilename}"`,
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=3600",
      "Access-Control-Allow-Origin": "*",
    };

    if (contentLength) {
      headers["Content-Length"] = contentLength;
    }

    return new NextResponse(body, { headers });
  } catch (err) {
    console.error("Download proxy error:", err);
    return new NextResponse("Download failed", { status: 502 });
  }
}
