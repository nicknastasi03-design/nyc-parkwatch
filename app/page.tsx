"use client";

import { BASE } from "@/lib/base";
import { useEffect, useRef, useState } from "react";
import MotionShell from "@/components/MotionShell";
import {
  ArrowUpRight,
  Calendar,
  Clapperboard,
  Construction,
  ExternalLink,
  Loader2,
  Search,
  TrainFront,
} from "lucide-react";

interface ParkReport {
  location: { label: string; borough: string; zip: string; street: string };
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
  }[];
  feedsOk?: { filming: boolean; closures: boolean };
}

const PRESETS = [
  "725 Bergen St, Brooklyn, NY",
  "600 Washington Ave, Brooklyn, NY",
  "240 Flatbush Ave, Brooklyn, NY",
  "145 E 16th St, New York, NY",
];

export default function Home() {
  const [query, setQuery] = useState("725 Bergen St, Brooklyn, NY");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<ParkReport | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  async function checkBlock(addr: string) {
    const clean = addr.trim();
    if (!clean) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setQuery(clean);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BASE}/api/parkwatch?address=${encodeURIComponent(clean)}`, {
        signal: controller.signal,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Lookup failed");
      setReport(json as ParkReport);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setError(e instanceof Error ? e.message : "Failed to load parking alerts");
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }

  useEffect(() => {
    const addr = new URLSearchParams(window.location.search).get("address");
    const t = setTimeout(() => checkBlock(addr || "725 Bergen St, Brooklyn, NY"), 0);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden">
      <MotionShell />
      <header className="sticky top-0 z-30 border-b border-[#bfd0e6] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="dk-display text-lg sm:text-xl font-bold text-[#102541] whitespace-nowrap">ParkWatch</span>
            <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-widest text-[#1557a0]">
              park.checkmyblock.me
            </span>
          </div>

          <nav className="flex shrink-0 items-center gap-2.5 sm:gap-3 text-xs font-medium text-[#53657d]">
            <a href="https://www.checkmyblock.me" className="hover:underline">
              CheckMyBlock
            </a>
            <a href="https://rent.checkmyblock.me" className="hidden sm:inline hover:underline">
              RentCheck
            </a>
            <a href="https://landlord.checkmyblock.me" className="hidden sm:inline hover:underline">
              Landlords
            </a>
            <a
              href="https://nycsubway.app"
              className="inline-flex items-center gap-1 font-semibold text-[#102541] hover:underline"
            >
              <TrainFront className="h-3.5 w-3.5 text-[#1557a0]" />
              Subway
              <ArrowUpRight className="h-3 w-3 opacity-60" />
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
        <section className="grid gap-8 border-b border-[#bfd0e6] pb-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div className="space-y-3">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1557a0]">
              NYC Curbside &amp; Filming Blueprint
            </div>
            <h1 data-reveal-text className="dk-display text-4xl font-semibold text-[#102541] sm:text-5xl">
              <span className="line-mask">
                <span className="reveal-item">Avoid filming tows</span>
              </span>
              <span className="line-mask">
                <span className="reveal-item">&amp; street closures.</span>
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#53657d]">
              Check NYC film-shoot parking holds, DOT street construction closures, and Alternate
              Side Parking status before leaving your car.
            </p>
          </div>

          <div className="space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                checkBlock(query);
              }}
              className="flex items-center gap-2 border border-[#bfd0e6] bg-white p-1.5"
            >
              <Search className="ml-2.5 h-4 w-4 shrink-0 text-[#53657d]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Where did you park? (e.g. 725 Bergen St)..."
                className="w-full bg-transparent py-2 text-sm text-[#102541] placeholder-[#6f8299] outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                data-magnetic="0.28"
                className="shrink-0 bg-[#1557a0] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:opacity-90 disabled:opacity-60"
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
                    className="border border-[#bfd0e6] bg-white px-2.5 py-1 text-xs font-medium text-[#53657d] hover:bg-[#d7e5f7]"
                  >
                    {p.replace(", Brooklyn, NY", " · BK").replace(", New York, NY", "")}
                  </button>
                ))}
              </div>
              <a
                href="https://portal.311.nyc.gov/article/?kanumber=KA-01011"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#1557a0] hover:underline"
              >
                <Calendar className="h-3.5 w-3.5" />
                NYC311 ASP
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </section>

        {error && (
          <div className="mt-6 border border-rose-400 bg-rose-50 p-4 text-sm text-rose-800">
            {error}
          </div>
        )}

        {report && (report.feedsOk?.filming === false || report.feedsOk?.closures === false) && (
          <div
            role="status"
            className="mt-6 border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
          >
            Some city data didn&apos;t load (
            {[report.feedsOk?.filming === false && "filming permits", report.feedsOk?.closures === false && "DOT closures"]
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
                ? { text: "STREET CLOSURES ACTIVE", bg: "#fef2f2", fg: "#b91c1c", border: "#fecaca" }
                : hasFilming
                ? { text: "FILMING PERMITS NEARBY", bg: "#fffbeb", fg: "#b45309", border: "#fde68a" }
                : filmingDown || closuresDown
                ? { text: "SOME DATA UNAVAILABLE", bg: "#f1f5f9", fg: "#53657d", border: "#cbd5e1" }
                : { text: "LOOKS CLEAR ON THIS BLOCK", bg: "#ecfdf5", fg: "#047857", border: "#a7f3d0" };
              return (
                <div
                  className="flex flex-wrap items-center justify-between gap-4 border p-5"
                  style={{ borderColor: "#bfd0e6", background: "#ffffff" }}
                >
                  <div>
                    <span
                      className="inline-block border px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-widest"
                      style={{ background: badge.bg, color: badge.fg, borderColor: badge.border }}
                    >
                      {badge.text}
                    </span>
                    <h2 className="dk-display mt-2 text-2xl font-semibold text-[#102541]">
                      {report.location.label}
                    </h2>
                  </div>
                  <div className="flex gap-6 font-mono text-xs">
                    <div>
                      <div className="text-[10px] uppercase text-[#53657d]">Filming Holds</div>
                      <div className="text-xl font-bold tabular-nums">{filmingDown ? "n/a" : report.filming.length}</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase text-[#53657d]">DOT Closures</div>
                      <div className="text-xl font-bold tabular-nums">{closuresDown ? "n/a" : report.closures.length}</div>
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="border border-[#bfd0e6] bg-white divide-y divide-[#bfd0e6]">
                <div className="flex items-center gap-2 bg-[#d7e5f7]/60 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#102541]">
                  <Clapperboard className="h-3.5 w-3.5 text-[#1557a0]" /> Filming No-Parking Permits
                </div>
                {report.feedsOk?.filming === false ? (
                  <div className="p-5 text-xs text-[#53657d]">Filming permits unavailable right now.</div>
                ) : report.filming.length === 0 ? (
                  <div className="p-5 text-xs text-[#53657d]">
                    No recent filming parking holds matched in {report.location.zip}.
                  </div>
                ) : (
                  report.filming.map((f) => (
                    <div key={f.id} className="p-4 space-y-1 text-xs">
                      <div className="flex justify-between gap-2 font-semibold">
                        <span className="text-[#1557a0]">{f.category}</span>
                        <span className="font-mono text-[11px] text-[#53657d]">
                          {f.start} → {f.end}
                        </span>
                      </div>
                      <p className="text-[#102541]">{f.parkingHeld}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="border border-[#bfd0e6] bg-white divide-y divide-[#bfd0e6]">
                <div className="flex items-center gap-2 bg-[#d7e5f7]/60 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#102541]">
                  <Construction className="h-3.5 w-3.5 text-[#1557a0]" /> DOT Closures on{" "}
                  {report.location.street}
                </div>
                {report.feedsOk?.closures === false ? (
                  <div className="p-5 text-xs text-[#53657d]">DOT closures unavailable right now.</div>
                ) : report.closures.length === 0 ? (
                  <div className="p-5 text-xs text-[#53657d]">
                    No DOT street closures returned for {report.location.street}.
                  </div>
                ) : (
                  report.closures.map((c) => (
                    <div key={c.id} className="p-4 space-y-1 text-xs">
                      <div className="flex justify-between gap-2 font-semibold">
                        <span>
                          {c.street} {c.between ? `(${c.between})` : ""}
                        </span>
                        <span className="font-mono text-[11px] text-[#53657d]">
                          {c.start} → {c.end}
                        </span>
                      </div>
                      <p className="text-[#53657d]">{c.purpose}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        )}

        <footer className="mt-14 flex flex-wrap items-center justify-between gap-2 border-t border-[#bfd0e6] pt-6 text-xs text-[#53657d]">
          <span>Built by Drevic — Need a custom web app or site?</span>
          <a
            href="https://drevic.com?ref=parkwatch"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#1557a0] hover:underline"
          >
            drevic.com
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </footer>
      </main>
    </div>
  );
}
