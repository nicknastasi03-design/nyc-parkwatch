"use client";

import { BASE } from "@/lib/base";
import { steadyFetch } from "@/lib/load";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import CityMap, { type MapPlace } from "@/components/CityMap";
import GetHelp from "@/components/GetHelp";
import MotionShell from "@/components/MotionShell";
import ToolModel, { ToolLcd } from "@/components/ToolModel";
import { nice, niceAddress } from "@/lib/names";
import {
  ArrowUpRight,
  Calendar,
  Clapperboard,
  Construction,
  ExternalLink,
  Loader2,
  Search,
} from "lucide-react";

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
  const reading = !report
    ? loading
      ? { value: "--", note: "Checking city records" }
      : error
      ? { value: "--", note: "See the message below" }
      : { value: "Which street?", note: "Type an address to check it" }
    : closuresOff
    ? { value: "--", note: "Some city records did not load" }
    : filmingOff
    ? {
        value: report.closures.length,
        note: `street ${report.closures.length === 1 ? "closure" : "closures"} here. Film permits not available.`,
      }
    : { value: report.filming.length + report.closures.length, note: "film permits and street closures listed" };

  return (
    <div className="min-h-screen overflow-x-hidden">
      <MotionShell />
      <main className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
        <section className="nn-hero">
          <div className="space-y-3">
            <div className="text-[0.8125rem] font-semibold text-[var(--c-accent)]">
              NYC curbside check
            </div>
            <h1 data-reveal-text className="dk-display text-4xl font-semibold text-[var(--c-ink)] sm:text-5xl">
              <span className="line-mask">
                <span className="reveal-item">Temporary no parking signs?</span>
              </span>{" "}
              <span className="line-mask">
                <span className="reveal-item">Check your street.</span>
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[var(--c-muted)]">
              They are often for a film shoot, road work or a city project. Read the sign for the
              dates and who posted it, and call 311 if it does not say. Type an address to see full
              construction closures on that street.
            </p>
          </div>

          <ToolModel slug="park" />
          <div className="nn-deck">
            <ToolLcd label={report ? niceAddress(report.location.label) : undefined} value={reading.value} note={reading.note} busy={loading} />
            <div className="nn-ctl">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                checkBlock(query);
              }}
              className="nn-field"
            >
              <Search className="ml-2.5 h-4 w-4 shrink-0 text-[var(--c-muted)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Where did you park? (e.g. 725 Bergen St)..."
                className="w-full bg-transparent py-2 text-sm text-[var(--c-ink)] placeholder-[var(--c-subtle)] outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                data-magnetic="0.28"
                className="rounded-md shrink-0 nn-key px-4 py-2 text-[0.8125rem] font-semibold text-[var(--c-surface)] hover:opacity-90 disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Scan"}
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => checkBlock(p)}
                    className="nn-k"
                  >
                    {p.replace(", Brooklyn, NY", " · BK").replace(", New York, NY", "")}
                  </button>
                ))}
              </div>
              <a
                href="https://portal.311.nyc.gov/article/?kanumber=KA-01011"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[0.6875rem] font-semibold text-[var(--c-accent)] hover:underline"
              >
                <Calendar className="h-3.5 w-3.5" />
                NYC311 ASP
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            </div>
          </div>
        </section>

        {error && (
          <div className="nn-note mt-6 bg-[var(--c-bad-soft)] p-4 text-sm text-[var(--c-bad)]">
            {error}
          </div>
        )}

        {report && ((report.feedsOk?.filming === false && !report.filmStaleSince) || report.feedsOk?.closures === false) && (
          <div
            role="status"
            className="nn-note mt-6 bg-[var(--c-warn-soft)] p-4 text-sm text-[var(--c-warn)]"
          >
            Some city data didn&apos;t load (
            {[report.feedsOk?.filming === false && !report.filmStaleSince && "filming permits", report.feedsOk?.closures === false && "DOT closures"]
              .filter(Boolean)
              .join(", ")}
            ). Try again in a minute.
          </div>
        )}

        {report && (
          <section aria-live="polite" aria-busy={loading} className="mt-10 space-y-6">
            {(() => {
              const filmingDown = report.feedsOk?.filming === false;
              const closuresDown = report.feedsOk?.closures === false;
              const hasClosures = !closuresDown && report.closures.length > 0;
              const hasFilming = !filmingDown && report.filming.length > 0;
              const badge = hasClosures
                ? { text: "Closures listed on this street", bg: "var(--c-bad-soft)", fg: "var(--c-bad)", border: "var(--c-bad)" }
                : hasFilming
                ? { text: "Filming permits nearby", bg: "var(--c-warn-soft)", fg: "var(--c-warn)", border: "var(--c-warn)" }
                : filmingDown || closuresDown
                ? { text: "Some data unavailable", bg: "var(--c-surface-2)", fg: "var(--c-muted)", border: "var(--c-border)" }
                : { text: "Nothing listed for this street", bg: "var(--c-ok-soft)", fg: "var(--c-ok)", border: "var(--c-ok)" };
              return (
                <div
                  className="nn-sheet is-lead flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <span
                      className="rounded-lg inline-block border px-2.5 py-0.5 font-mono text-[0.625rem] font-bold tracking-widest"
                      style={{ background: badge.bg, color: badge.fg, borderColor: badge.border }}
                    >
                      {badge.text}
                    </span>
                    <h2 className="dk-display mt-2 text-2xl font-semibold text-[var(--c-ink)]">
                      {niceAddress(report.location.label)}
                    </h2>
                  </div>
                  <div className="flex gap-6 font-mono text-xs">
                    {!filmingDown && (
                      <div>
                        <div className="text-[0.8125rem] text-[var(--c-muted)]">Filming holds</div>
                        <div className="text-xl font-bold tabular-nums">{report.filming.length}</div>
                      </div>
                    )}
                    <div>
                      <div className="text-[0.8125rem] text-[var(--c-muted)]">DOT closures</div>
                      <div className="text-xl font-bold tabular-nums">{closuresDown ? "n/a" : report.closures.length}</div>
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="nn-sheet divide-y divide-[var(--c-border)]">
                <div className="rounded-md flex items-center gap-2 bg-[var(--c-surface-2)]/60 px-4 py-2.5 text-[0.8125rem] font-semibold text-[var(--c-ink)]">
                  <Clapperboard className="h-3.5 w-3.5 text-[var(--c-accent)]" /> Filming no-parking permits
                </div>
                {report.feedsOk?.filming === false ? (
                  <div className="p-5 text-xs text-[var(--c-muted)]">
                    {report.filmStaleSince
                      ? `The city hasn't added a filming permit to its public list since ${new Date(report.filmStaleSince + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}, so we can't tell you about shoots right now. Look for paper "No Parking" signs on your block.`
                      : "Filming permits unavailable right now."}
                  </div>
                ) : report.filming.length === 0 ? (
                  <div className="p-5 text-xs text-[var(--c-muted)]">
                    No filming holds now or coming up in {report.location.zip}.
                  </div>
                ) : (
                  report.filming.map((f) => (
                    <div key={f.id} className="p-4 space-y-1 text-xs">
                      <div className="flex justify-between gap-2 font-semibold">
                        <span className="text-[var(--c-accent)]">{f.category}</span>
                        <span className="font-mono text-[0.6875rem] text-[var(--c-muted)]">
                          {f.start} → {f.end}
                        </span>
                      </div>
                      <p className="text-[var(--c-ink)]">{nice(f.parkingHeld)}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="nn-sheet divide-y divide-[var(--c-border)]">
                <div className="rounded-md flex items-center gap-2 bg-[var(--c-surface-2)]/60 px-4 py-2.5 text-[0.8125rem] font-semibold text-[var(--c-ink)]">
                  <Construction className="h-3.5 w-3.5 text-[var(--c-accent)]" /> DOT closures on{" "}
                  {nice(report.location.street)}
                </div>
                {report.feedsOk?.closures === false ? (
                  <div className="p-5 text-xs text-[var(--c-muted)]">DOT closures unavailable right now.</div>
                ) : report.closures.length === 0 ? (
                  <div className="p-5 text-xs text-[var(--c-muted)]">
                    No street work closures now or coming up on {nice(report.location.street)}.
                  </div>
                ) : (
                  <>
                  {closedLines.length > 0 && report.location.at && (
                    <div className="py-4">
                      <CityMap base="/park" label={`Map of closures on ${nice(report.location.street)}`} me={report.location.at} places={NO_PLACES} lines={closedLines} miles={0.35} plain />
                      <p className="mt-2 text-xs text-[var(--c-muted)]">
                        Red blocks have a closure now or coming up. The white dot is your address. Closures farther along the street show when you zoom out.
                      </p>
                    </div>
                  )}
                  {report.closures.map((c) => (
                    <div key={c.id} className="p-4 space-y-1 text-xs">
                      <div className="flex justify-between gap-2 font-semibold">
                        <span>
                          {nice(c.street)} {c.between ? `(${nice(c.between)})` : ""}
                        </span>
                        <span className="font-mono text-[0.6875rem] text-[var(--c-muted)]">
                          {c.start} → {c.end}
                        </span>
                      </div>
                      <p className="text-[var(--c-muted)]">{c.purpose}</p>
                    </div>
                  ))}
                  </>
                )}
              </div>
            </div>
          </section>
        )}

        <GetHelp />

        {children}


        <footer className="mt-14 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--c-border)] pt-6 text-xs text-[var(--c-muted)]">
          <span>Built by Drevic. Need a custom web app or site?</span>
          <a
            href="https://drevic.com?ref=parkwatch"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[var(--c-accent)] hover:underline"
          >
            drevic.com
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </footer>
      </main>
    </div>
  );
}
