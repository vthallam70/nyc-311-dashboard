import { useCallback, useEffect, useMemo, useState } from "react";
import { dayLabel, hourLabel, loadDataset, summarize, type Dataset, type Filters as F } from "./data";
import { Filters } from "./components/Filters";
import { KpiCards } from "./components/KpiCards";
import { BarChart } from "./components/BarChart";
import { TypeTable } from "./components/TypeTable";

const DATA_URL = `${import.meta.env.BASE_URL}data.json`;

// Filters live in the URL (?borough=Queens&from=2024-01-05&to=2024-01-12) so any view can be shared.
function readUrl(d: Dataset): F {
  const q = new URLSearchParams(window.location.search);
  const b = d.boroughs.indexOf(q.get("borough") ?? "");
  const from = Math.max(0, d.days.indexOf(q.get("from") ?? ""));
  const toIdx = d.days.indexOf(q.get("to") ?? "");
  const to = toIdx >= from ? toIdx : d.days.length - 1;
  return { borough: b >= 0 ? b : null, from, to };
}
function writeUrl(d: Dataset, f: F) {
  const q = new URLSearchParams();
  if (f.borough !== null) q.set("borough", d.boroughs[f.borough]);
  if (f.from > 0) q.set("from", d.days[f.from]);
  if (f.to < d.days.length - 1) q.set("to", d.days[f.to]);
  const s = q.toString();
  window.history.replaceState(null, "", s ? `?${s}` : window.location.pathname);
}

export default function App({ dataUrl = DATA_URL }: { dataUrl?: string }) {
  const [data, setData] = useState<Dataset | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<F | null>(null);

  const load = useCallback(() => {
    setError(null);
    loadDataset(dataUrl)
      .then((d) => { setData(d); setFilters(readUrl(d)); })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Could not load data"));
  }, [dataUrl]);
  useEffect(load, [load]);

  const update = (f: F) => { setFilters(f); if (data) writeUrl(data, f); };
  const summary = useMemo(() => (data && filters ? summarize(data, filters) : null), [data, filters]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <div className="wrap">
          <h1>NYC 311 Service Requests</h1>
          <p className="sub">What New Yorkers reported to 311 in January 2024, by borough, day, hour and complaint type.</p>
        </div>
      </header>
      <main id="main" className="wrap" aria-busy={!summary && !error}>
        {error && (
          <div className="card error" role="alert">
            <p>{error}</p>
            <button type="button" onClick={load}>Try again</button>
          </div>
        )}
        {!error && !summary && <p className="loading" role="status">Loading 287,000 requests…</p>}
        {data && filters && summary && (
          <>
            <Filters data={data} value={filters} onChange={update} />
            <KpiCards s={summary} />
            <div className="charts">
              <BarChart title="Requests per day"
                description={`Daily requests${filters.borough !== null ? ` in ${data.boroughs[filters.borough]}` : ""}, ${dayLabel(data.days[filters.from])} to ${dayLabel(data.days[filters.to])}. Busiest bar highlighted.`}
                unit="requests" tickEvery={summary.perDay.length > 16 ? 5 : 1}
                bars={summary.perDay.map((d) => ({ label: dayLabel(d.date, { weekday: "short", month: "short", day: "numeric" }), short: dayLabel(d.date, { day: "numeric" }), value: d.count }))} />
              <BarChart title="Requests by hour of day"
                description={`When requests were made across all of January${filters.borough !== null ? ` in ${data.boroughs[filters.borough]}` : ""}. The date filter does not apply here.`}
                unit="requests" tickEvery={3}
                bars={summary.perHour.map((v, h) => ({ label: hourLabel(h), short: hourLabel(h).replace(" ", "").toLowerCase(), value: v }))} />
            </div>
            <TypeTable rows={summary.byType} />
          </>
        )}
      </main>
      <footer className="wrap foot">
        <p>Source: <a href="https://data.cityofnewyork.us/Social-Services/311-Service-Requests-from-2010-to-Present/erm2-nwe9">NYC Open Data, 311 Service Requests</a>. Counts are requests created, not verified incidents. Built with React and TypeScript.</p>
      </footer>
    </>
  );
}
