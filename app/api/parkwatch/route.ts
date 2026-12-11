import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 30;

const FILMING_URL = "https://data.cityofnewyork.us/resource/tg4x-b46p.json";
const DOT_CLOSURES_URL = "https://data.cityofnewyork.us/resource/i6b5-j7bu.json";

async function fetchJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8500);
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "NYCParkWatch/1.0" },
      signal: controller.signal,
      next: { revalidate: 1800 },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const address = sp.get("address")?.trim() || "725 Bergen St, Brooklyn, NY";

  let borough = "Brooklyn";
  let zip = "11238";
  let street = "BERGEN";
  let label = address;

  try {
    const geo = await fetchJson<{
      features?: Array<{
        properties?: {
          label?: string;
          borough?: string;
          postalcode?: string;
          street?: string;
        };
      }>;
    }>(`https://geosearch.planninglabs.nyc/v2/search?text=${encodeURIComponent(address)}&size=1`);
    const feat = geo.features?.[0]?.properties;
    if (feat?.label) {
      label = feat.label;
      borough = feat.borough || borough;
      zip = feat.postalcode || zip;
      street = (feat.street || "").split(" ")[0]?.toUpperCase() || street;
    }
  } catch {
    /* fallback to defaults */
  }

  const boroCodeMap: Record<string, string> = {
    Manhattan: "1",
    Bronx: "2",
    Brooklyn: "3",
    Queens: "4",
    "Staten Island": "5",
  };
  const boroCode = boroCodeMap[borough] || "3";

  const [filmRes, dotRes] = await Promise.allSettled([
    fetchJson<Array<Record<string, string>>>(
      `${FILMING_URL}?$where=${encodeURIComponent(
        `borough='${borough}'`
      )}&$order=${encodeURIComponent("startdatetime DESC")}&$limit=25`
    ),
    fetchJson<Array<Record<string, string>>>(
      `${DOT_CLOSURES_URL}?$where=${encodeURIComponent(
        `borough_code='${boroCode}' AND upper(onstreetname) like '%${street.replace(/'/g, "''")}%'`
      )}&$order=${encodeURIComponent("work_start_date DESC")}&$limit=20`
    ),
  ]);

  const filming =
    filmRes.status === "fulfilled"
      ? filmRes.value
          .filter((f) => {
            const zips = (f.zipcode_s || "").split(",").map((z) => z.trim());
            return !zip || zips.includes(zip) || (f.parkingheld || "").toUpperCase().includes(street);
          })
          .slice(0, 12)
          .map((f, i) => ({
            id: f.eventid || `film-${i}`,
            category: f.category || f.eventtype || "Filming",
            start: (f.startdatetime || "").slice(0, 16).replace("T", " "),
            end: (f.enddatetime || "").slice(0, 16).replace("T", " "),
            parkingHeld: f.parkingheld || "Check posted signs on block",
          }))
      : [];

  const closures =
    dotRes.status === "fulfilled"
      ? dotRes.value.map((c, i) => ({
          id: c.uniqueid || `dot-${i}`,
          street: c.onstreetname || street,
          between: [c.fromstreetname, c.tostreetname].filter(Boolean).join(" → "),
          purpose: c.purpose || "Street Work / Closure",
          start: (c.work_start_date || "").slice(0, 10),
          end: (c.work_end_date || "").slice(0, 10),
        }))
      : [];

  const allOk = filmRes.status === "fulfilled" && dotRes.status === "fulfilled";

  return NextResponse.json(
    {
      location: { label, borough, zip, street },
      filming,
      closures,
      feedsOk: {
        filming: filmRes.status === "fulfilled",
        closures: dotRes.status === "fulfilled",
      },
    },
    {
      headers: {
        "Cache-Control": allOk
          ? "public, s-maxage=1800, stale-while-revalidate=3600"
          : "no-store",
      },
    }
  );
}
