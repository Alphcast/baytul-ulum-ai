import { NextRequest } from "next/server";

export const revalidate = 0;

function getDateStr(date: Date): string {
  const dd = date.getDate().toString().padStart(2, "0");
  const mm = (date.getMonth() + 1).toString().padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;

  try {
    if (searchParams.get("ipgeo") === "true") {
      const res = await fetch("https://ipapi.co/json/", {
        headers: { "User-Agent": "BaytulUlumAI/1.0" },
      });
      if (!res.ok) throw new Error("IP geolocation failed");
      const data = await res.json();
      return Response.json({
        latitude: data.latitude,
        longitude: data.longitude,
        city: data.city || "Unknown",
        country: data.country_name || data.country || "Unknown",
      });
    }

    if (searchParams.get("geocode") === "true") {
      const lat = searchParams.get("lat");
      const lng = searchParams.get("lng");
      if (!lat || !lng) {
        return Response.json({ error: "lat and lng required" }, { status: 400 });
      }
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`,
        { headers: { "User-Agent": "BaytulUlumAI/1.0" } }
      );
      if (!res.ok) throw new Error("Geocode failed");
      const data = await res.json();
      return Response.json({
        latitude: parseFloat(lat),
        longitude: parseFloat(lng),
        city:
          data.address?.city ||
          data.address?.town ||
          data.address?.village ||
          data.address?.county ||
          "Unknown",
        country: data.address?.country || "Unknown",
      });
    }

    const dateStr = getDateStr(new Date());
    const method = searchParams.get("method") || "2";
    const city = searchParams.get("city");
    const country = searchParams.get("country");
    const lat = searchParams.get("lat");
    const lng = searchParams.get("lng");

    let url: string;

    if (city && country) {
      url = `https://api.aladhan.com/v1/timingsByCity/${dateStr}?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}`;
      const state = searchParams.get("state");
      if (state) url += `&state=${encodeURIComponent(state)}`;
    } else if (lat && lng) {
      url = `https://api.aladhan.com/v1/timings/${dateStr}?latitude=${lat}&longitude=${lng}&method=${method}`;
    } else {
      return Response.json(
        { error: "Provide lat/lng or city/country" },
        { status: 400 }
      );
    }

    const res = await fetch(url, {
      headers: { "User-Agent": "BaytulUlumAI/1.0" },
    });
    if (!res.ok) throw new Error(`AlAdhan responded with ${res.status}`);

    const data = await res.json();
    if (data.code !== 200) throw new Error("Invalid AlAdhan response");

    return Response.json(data);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[Prayer Times API]", message);
    return Response.json({ error: message }, { status: 502 });
  }
}
