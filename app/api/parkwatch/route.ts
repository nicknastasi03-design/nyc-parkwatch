import { NextRequest, NextResponse } from "next/server";
import { pickAddress, outsideNyc, NO_ADDRESS, OUTSIDE_NYC } from "@/lib/address";

export const maxDuration = 30;

const FILMING_URL = "https://data.cityofnewyork.us/resource/tg4x-b46p.json";
const DOT_CLOSURES_URL = "https://data.cityofnewyork.us/resource/i6b5-j7bu.json";

// The street-closure feed uses letters for boroughs, and B is Brooklyn.
const DOT_BORO: Record<string, string> = { Manhattan: "M", Bronx: "X", Brooklyn: "B", Queens: "Q", "Staten Island": "S" };
// City records pad numbered streets ("EAST   16 STREET").
const squash = (s: string) => s.toUpperCase().replace(/\s+/g, " ").trim();
// The filming feed has stopped for months at a time. Past this many days it can't tell us what is happening now.
const FILM_STALE_DAYS = 14;

/** New York time in the zoneless form Open Data stores. */
function nyStamp(offsetDays = 0) {
  return new Date(Date.now() + offsetDays * 86400_000)
    .toLocaleString("sv-SE", { timeZone: "America/New_York" })
    .replace(" ", "T");
}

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

  if (outsideNyc(address)) {
    return NextResponse.json({ error: OUTSIDE_NYC }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  let borough = "Brooklyn";
  let zip = "11238";
  let street = "BERGEN STREET";
  let found = false;
  let lookupDown = false;
  let label = address;
  let at: [number, number] | null = null;

  try {
    const geo = await fetchJson<{
      features?: Array<{
        geometry?: { coordinates?: [number, number] };
        properties?: {
          label?: string;
          borough?: string;
          postalcode?: string;
          street?: string;
        };
      }>;
    }>(`https://geosearch.planninglabs.nyc/v2/search?text=${encodeURIComponent(address)}&size=10`);
    const hit = pickAddress(address, geo.features);
    const feat = hit?.properties;
    const c = hit?.geometry?.coordinates;
    if (c) at = [c[1], c[0]];
    if (feat?.label) {
      label = feat.label;
      borough = feat.borough || borough;
      zip = feat.postalcode || zip;
      street = squash(feat.street || "") || street;
      found = true;
    }
  } catch {
    lookupDown = true;
  }
  if (!found) {
    return NextResponse.json(
      {
        error: lookupDown
          ? "The city's address lookup isn't answering. Try again in a minute."
          : NO_ADDRESS,
      },
      { status: lookupDown ? 502 : 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  const now = nyStamp();
  const today = now.slice(0, 10);
  const [filmRes, dotRes, filmMaxRes] = await Promise.allSettled([
    fetchJson<Array<Record<string, string>>>(
      `${FILMING_URL}?$where=${encodeURIComponent(
        `borough='${borough}' AND enddatetime >= '${now}'`
      )}&$order=${encodeURIComponent("startdatetime")}&$limit=1000`
    ),
    fetchJson<Array<Record<string, string> & { the_geom?: { coordinates?: number[][][] } }>>(
      `${DOT_CLOSURES_URL}?$where=${encodeURIComponent(
        `borough_code='${DOT_BORO[borough] || "B"}' AND onstreetname like '${street.replace(/'/g, "''").replace(/ /g, "%")}' AND work_end_date >= '${today}T00:00:00'`
      )}&$order=${encodeURIComponent("work_start_date")}&$limit=200`
    ),
    fetchJson<Array<{ m?: string }>>(`${FILMING_URL}?$select=${encodeURIComponent("max(enteredon) as m")}`),
  ]);

  const filming =
    filmRes.status === "fulfilled"
      ? filmRes.value
          .filter((f) => {
            const zips = (f.zipcode_s || "").split(",").map((z) => z.trim());
            return !zip || zips.includes(zip) || squash(f.parkingheld || "").includes(street);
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

  // One block often has several permits for the same dates, so they become one closure with every reason listed.
  const rows =
    dotRes.status === "fulfilled"
      ? dotRes.value.filter((c) => squash(c.onstreetname || "") === street).map((c, i) => ({
          id: c.uniqueid || `dot-${i}`,
          street: squash(c.onstreetname || street),
          between: [c.fromstreetname, c.tostreetname].filter(Boolean).join(" → "),
          purpose: c.purpose || "Street work / closure",
          start: (c.work_start_date || "").slice(0, 10),
          end: (c.work_end_date || "").slice(0, 10),
          line: c.the_geom?.coordinates ?? [],
        }))
      : [];

  const merged = new Map<string, (typeof rows)[number]>();
  for (const r of rows) {
    const key = [r.between, r.start, r.end].join("|");
    const had = merged.get(key);
    const why = r.purpose.charAt(0) + r.purpose.slice(1).toLowerCase();
    if (!had) merged.set(key, { ...r, purpose: why });
    else if (!had.purpose.includes(why)) had.purpose += `. ${why}`;
  }
  const closures = [...merged.values()].slice(0, 30);

  const filmThrough = filmMaxRes.status === "fulfilled" ? (filmMaxRes.value[0]?.m || "").slice(0, 10) : "";
  const filmStale = !!filmThrough && filmThrough < nyStamp(-FILM_STALE_DAYS).slice(0, 10);
  const allOk = filmRes.status === "fulfilled" && dotRes.status === "fulfilled";

  return NextResponse.json(
    {
      location: { label, borough, zip, street, at },
      filming,
      closures,
      filmStaleSince: filmStale ? filmThrough : null,
      feedsOk: {
        filming: filmRes.status === "fulfilled" && !filmStale,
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
