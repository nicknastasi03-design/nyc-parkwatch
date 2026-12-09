"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  Car,
  Clapperboard,
  Construction,
  ExternalLink,
  Loader2,
  MapPin,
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

  async function checkBlock(addr: string) {
    const clean = addr.trim();
    if (!clean) return;
    setQuery(clean);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/parkwatch?address=${encodeURIComponent(clean)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Lookup failed");
      setReport(json as ParkReport);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load parking alerts");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    checkBlock("725 Bergen St, Brooklyn, NY");
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-400 text-slate-950">
              <Car className="h-4 w-4" />
            </div>
            <div>
              <span className="font-semibold tracking-tight text-white">ParkWatch</span>
              <span className="ml-1.5 rounded bg-sky-400/15 px-1.5 py-0.5 text-[10px] font-medium text-sky-300">
                park.checkmyblock.me
              </span>
            </div>
          </div>

          <nav className="flex items-center gap-1.5 text-xs">
            <a
              href="https://www.checkmyblock.me"
              className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-slate-600"
            >
              <MapPin className="h-3.5 w-3.5 text-amber-400" />
              <span className="hidden sm:inline">CheckMyBlock</span>
            </a>
            <a
              href="https://rent.checkmyblock.me"
              className="rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-slate-600"
            >
              RentCheck
            </a>
            <a
              href="https://landlord.checkmyblock.me"
              className="rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-slate-600"
            >
              Landlords
            </a>
            <a
              href="https://nycsubway.app"
              className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-slate-600"
            >
              <TrainFront className="h-3.5 w-3.5 text-sky-400" />
              <ArrowUpRight className="h-3 w-3 opacity-60" />
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pb-20 pt-10 space-y-6">
        <section className="space-y-3">
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Avoid <span className="text-sky-400">filming tows &amp; street closures</span> on your block.
          </h1>
          <p className="max-w-2xl text-sm text-slate-400">
            Check NYC film-shoot parking holds, DOT street construction closures, and official
            Alternate Side Parking status before leaving your car.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              checkBlock(query);
            }}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Where did you park? (e.g. 725 Bergen St, Brooklyn)..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-sky-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-300 disabled:opacity-60"
            >
              {loading ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : "Check Street"}
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => checkBlock(p)}
                  className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs text-slate-300 hover:border-sky-400/50"
                >
                  {p.replace(", Brooklyn, NY", " · BK").replace(", New York, NY", "")}
                </button>
              ))}
            </div>
            <a
              href="https://portal.311.nyc.gov/article/?kanumber=KA-01011"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:underline"
            >
              <Calendar className="h-3.5 w-3.5" />
              Official NYC311 ASP Status
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </section>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        {report && (
          <section className="space-y-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
              <div className="text-xs text-slate-400">Checked block</div>
              <h2 className="text-xl font-bold text-white">{report.location.label}</h2>
              <div className="mt-3 flex flex-wrap gap-3 text-xs">
                <span className="rounded-lg bg-slate-800 px-3 py-1.5 text-slate-200">
                  Filming Permits Nearby: <strong>{report.filming.length}</strong>
                </span>
                <span className="rounded-lg bg-slate-800 px-3 py-1.5 text-slate-200">
                  DOT Street Closures: <strong>{report.closures.length}</strong>
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
                <Clapperboard className="h-4 w-4 text-amber-400" /> Filming No-Parking Permits
              </h3>
              {report.filming.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-xs text-slate-400">
                  No recent filming parking holds matched in {report.location.zip}.
                </div>
              ) : (
                report.filming.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-amber-300">{f.category}</span>
                      <span className="text-slate-400">
                        {f.start} → {f.end}
                      </span>
                    </div>
                    <p className="text-slate-200">{f.parkingHeld}</p>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
                <Construction className="h-4 w-4 text-sky-400" /> DOT Street Closures on {report.location.street}
              </h3>
              {report.closures.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-xs text-slate-400">
                  No DOT street closures returned for {report.location.street}.
                </div>
              ) : (
                report.closures.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">
                        {c.street} {c.between ? `(${c.between})` : ""}
                      </span>
                      <span className="text-slate-400">
                        {c.start} → {c.end}
                      </span>
                    </div>
                    <p className="text-slate-300">{c.purpose}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
