"use client";

import { BASE } from "@/lib/base";
import { steadyFetch } from "@/lib/load";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import CityMap, { type MapPlace } from "@/components/CityMap";
import GetHelp from "@/components/GetHelp";
import MotionShell from "@/components/MotionShell";
import ToolModel, { ToolLcd } from "@/components/ToolModel";
import { nice, niceAddress } from "@/lib/names";
import { ArrowUpRight, CircleAlert, CircleCheck, CircleHelp, ExternalLink } from "lucide-react";

interface ParkReport {
  location: { label: string; borough: string; zip: string; street: string; at?: [number, number] | null };
  filming: {
    id: string;
    category: string;
    start: string;
    end: string;
    parkingHeld: string;
  }[];
  closures: {
    id: string;
    street: string;
    between: string;
    purpose: string;
    start: string;
    end: string;
    line?: number[][][];
  }[];
  filmStaleSince?: string | null;
  feedsOk?: { filming: boolean; closures: boolean };
}

const NO_PLACES: MapPlace[] = [];

const PRESETS = [
  "725 Bergen St, Brooklyn, NY",
  "620 Washington Ave, Brooklyn, NY",
  "240 Flatbush Ave, Brooklyn, NY",
  "145 E 16th St, New York, NY",
];

// "2026-12-05" or "2026-12-05 07:00" from the city lists, written the way a person would say it.
function fmtWhen(v: string) {
  const [day, time] = v.split(" ");
  const d = new Date(`${day}T${time || "12:00"}`);
  if (Number.isNaN(d.getTime())) return v;
  const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  return time ? `${date}, ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}` : date;
}

export default function Tool({ children }: { children?: ReactNode }) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<ParkReport | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const closedLines = useMemo(() => (report?.closures ?? []).flatMap((c) => c.line ?? []), [report]);

  async function checkBlock(addr: string) {
    const clean = addr.trim();
    abortRef.current?.abort();
    if (!clean) {
      setReport(null);
      setLoading(false);
      setError("Type a building number and street, like 725 Bergen St, Brooklyn.");
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setQuery(clean);
    setLoading(true);
    setError(null);
    try {
      const res = await steadyFetch(`${BASE}/api/parkwatch?address=${encodeURIComponent(clean)}`, {
        signal: controller.signal,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Lookup failed");
      setReport(json as ParkReport);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setReport(null); // never leave the last address's results under an error
      setError(e instanceof Error ? e.message : "Failed to load parking alerts");
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }

  useEffect(() => {
    const addr = new URLSearchParams(window.location.search).get("address");
    if (!addr) return; // a fresh visit starts empty; nothing is looked up until asked
    const t = setTimeout(() => checkBlock(addr), 0);
    return () => clearTimeout(t);
  }, []);

  // The big display. A lookup that failed must never read as zero, and missing film data is left out of the count.
  const filmingOff = report?.feedsOk?.filming === false;
  const closuresOff = report?.feedsOk?.closures === false;
  const reading = loading
    ? { value: "Checking", note: "Checking city records" }
    : error
    ? { value: query.trim() ? "No answer." : "Which street?", note: error }
    : !report
    ? { value: "Which street?", note: "Type an address to check it" }
    : closuresOff
    ? { value: "Not available", note: "Some city records did not load" }
    : filmingOff
    ? {
        value: report.closures.length,
        note: `street ${report.closures.length === 1 ? "closure" : "closures"} here. Film permits not available.`,
      }
    : { value: report.filming.length + report.closures.length, note: "film permits and street closures listed" };

  const hasClosures = !!report && !closuresOff && report.closures.length > 0;
  const hasFilming = !!report && !filmingOff && report.filming.length > 0;
  const status = hasClosures
    ? { text: "Closures listed on this street", color: "var(--c-bad)", Icon: CircleAlert }
    : hasFilming
    ? { text: "Filming permits nearby", color: "var(--c-warn)", Icon: CircleAlert }
    : filmingOff || closuresOff
    ? { text: "Some data unavailable", color: "var(--c-muted)", Icon: CircleHelp }
    : { text: "Nothing listed for this street", color: "var(--c-ok)", Icon: CircleCheck };

  return (
    <div className="min-h-screen">
      <MotionShell />
      <main className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
        <section className="nn-hero">
          <div>
            <h1>Temporary no parking signs? Check your street.</h1>
            <p>
              They are often for a film shoot, road work or a city project. Read the sign for the
              dates and who posted it, and call 311 if it does not say. Type an address to see full
              construction closures on that street.
            </p>
          </div>

          <ToolModel slug="park" />
          <div className="nn-deck">
            <ToolLcd
              label={report && !loading && !error ? niceAddress(report.location.label) : undefined}
              value={reading.value}
              note={reading.note}
              busy={loading}
              share={!report || error || closuresOff ? null : { slug: "park", title: niceAddress(report.location.label), big: reading.value, unit: filmingOff ? `street ${report.closures.length === 1 ? "closure" : "closures"} listed` : "film permits and street closures listed", notes: [filmingOff ? "Film permits aren't included: the city's list isn't available." : "", "Posted signs still count, even when nothing is listed here. Read them before you park."], q: `&address=${encodeURIComponent(report.location.label)}` }}
            />
            <div className="nn-ctl">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  checkBlock(query);
                }}
                className="nn-field"
              >
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Where did you park?"
                  aria-label="Building number and street where you parked"
                  autoComplete="street-address"
                  enterKeyHint="search"
                />
                <button type="submit" disabled={loading} className="nn-key">
                  Scan
                </button>
              </form>
              <p role="alert" className="sr-only">{error}</p>

              {report && ((report.feedsOk?.filming === false && !report.filmStaleSince) || closuresOff) && (
                <p role="status" className="nn-note">
                  Some city data didn&apos;t load (
                  {[report.feedsOk?.filming === false && !report.filmStaleSince && "filming permits", closuresOff && "DOT closures"]
                    .filter(Boolean)
                    .join(", ")}
                  ). Try again in a minute.
                </p>
              )}

              <p className="nn-label">Or try one of these</p>
              <div className="nn-keys is-list pk-examples" role="group" aria-label="Example addresses">
                {PRESETS.map((p) => (
                  <button key={p} type="button" onClick={() => checkBlock(p)} aria-pressed={query === p} className="nn-k">
                    {p.replace(", Brooklyn, NY", ", Brooklyn").replace(", New York, NY", ", Manhattan")}
                  </button>
                ))}
              </div>
              <a
                href="https://portal.311.nyc.gov/article/?kanumber=KA-01011"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 justify-self-start"
              >
                Alternate side parking rules on NYC311
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {report && (
          <section aria-live="polite" aria-busy={loading} className="space-y-10">
            <div className="nn-sheet is-lead">
              <h2 className="dk-display text-[2rem]">{niceAddress(report.location.label)}</h2>
              <p className="mt-2 flex items-start gap-2 text-[1.0625rem] font-bold" style={{ color: status.color }}>
                <status.Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                {status.text}
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-x-5">
                {[
                  ["Filming holds", filmingOff ? "n/a" : report.filming.length],
                  ["DOT closures", closuresOff ? "n/a" : report.closures.length],
                ].map(([k, v]) => (
                  <div key={k} className="border-t border-[var(--c-border)] py-3">
                    <dt className="text-[0.875rem] text-[var(--c-muted)]">{k}</dt>
                    <dd className="text-[2.5rem] font-extrabold leading-none tabular-nums [font-stretch:80%]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
              <div className="nn-sheet">
                <h3 className="text-[1.5rem] leading-tight">Filming no-parking permits</h3>
                {filmingOff ? (
                  <p className="mt-2 leading-relaxed">
                    {report.filmStaleSince
                      ? `The city hasn't added a filming permit to its public list since ${new Date(report.filmStaleSince + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}, so we can't tell you about shoots right now. Look for paper "No Parking" signs on your block.`
                      : "Filming permits unavailable right now."}
                  </p>
                ) : report.filming.length === 0 ? (
                  <p className="mt-2 leading-relaxed">No filming holds now or coming up in {report.location.zip}.</p>
                ) : (
                  <ul className="mt-3">
                    {report.filming.map((f) => (
                      <li key={f.id} className="border-t border-[var(--c-border)] py-3">
                        <p className="font-extrabold">{f.category}</p>
                        <p className="text-[0.875rem] tabular-nums text-[var(--c-muted)]">
                          {fmtWhen(f.start)} to {fmtWhen(f.end)}
                        </p>
                        <p className="mt-1 text-[0.9375rem] leading-relaxed">{nice(f.parkingHeld)}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="nn-sheet">
                <h3 className="text-[1.5rem] leading-tight">DOT closures on {nice(report.location.street)}</h3>
                {closuresOff ? (
                  <p className="mt-2 leading-relaxed">DOT closures unavailable right now.</p>
                ) : report.closures.length === 0 ? (
                  <p className="mt-2 leading-relaxed">
                    No street work closures now or coming up on {nice(report.location.street)}.
                  </p>
                ) : (
                  <>
                    {closedLines.length > 0 && report.location.at && (
                      <div className="py-4">
                        <CityMap base="/park" label={`Map of closures on ${nice(report.location.street)}`} me={report.location.at} places={NO_PLACES} lines={closedLines} miles={0.35} plain />
                        <p className="mt-2 text-[0.875rem] text-[var(--c-muted)]">
                          Red blocks have a closure now or coming up. The ringed dot is your address. Closures farther along the street show when you zoom out.
                        </p>
                      </div>
                    )}
                    <ul className="mt-3">
                      {report.closures.map((c) => (
                        <li key={c.id} className="border-t border-[var(--c-border)] py-3">
                          <p className="font-extrabold">
                            {nice(c.street)}
                            {c.between && (
                              <span className="font-medium">
                                {" "}from {c.between.split(" → ").map((x) => nice(x)).join(" to ")}
                              </span>
                            )}
                          </p>
                          <p className="text-[0.875rem] tabular-nums text-[var(--c-muted)]">
                            {fmtWhen(c.start)} to {fmtWhen(c.end)}
                          </p>
                          <p className="mt-1 text-[0.9375rem] leading-relaxed">
                            {c.purpose.replace(/(?<![a-z])(d\.d\.c\.|ddc|dot|dep|mta)(?![a-z])/gi, (x) => x.toUpperCase())}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </div>
          </section>
        )}

        <GetHelp />

        {children}

        <footer className="mt-14 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[var(--c-border)] pt-4 text-[0.875rem] text-[var(--c-muted)]">
          <span>Built by Drevic. Need a custom web app or site?</span>
          <a
            href="https://drevic.com?ref=parkwatch"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-1 font-bold text-[var(--c-ink)] underline underline-offset-4"
          >
            drevic.com
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </footer>
      </main>
    </div>
  );
}
