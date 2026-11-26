// Typed access to the compact 311 dataset plus pure, testable aggregation helpers.

export interface Dataset {
  meta: { source: string; start: string; end: string; total: number };
  days: string[];       // ISO dates
  boroughs: string[];   // display names; "Unspecified" last
  types: string[];      // complaint types, most common first
  daily: [day: number, borough: number, type: number, count: number][];
  hourly: [borough: number, hour: number, count: number][];
}

export interface Filters {
  borough: number | null;  // null = all boroughs
  from: number;            // day index, inclusive
  to: number;              // day index, inclusive
}

export interface TypeCount { type: string; count: number; share: number }

export interface Summary {
  total: number;
  perDay: { date: string; count: number }[];
  perHour: number[];            // 24 buckets (whole month; hourly data is not split by day)
  byType: TypeCount[];          // sorted by count desc
  busiestDay: { date: string; count: number } | null;
  dailyAverage: number;
}

export async function loadDataset(url: string): Promise<Dataset> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load data (HTTP ${res.status})`);
  return (await res.json()) as Dataset;
}

export function summarize(data: Dataset, f: Filters): Summary {
  const perDayCounts = new Array<number>(data.days.length).fill(0);
  const typeCounts = new Map<number, number>();
  let total = 0;
  for (const [d, b, t, n] of data.daily) {
    if (d < f.from || d > f.to) continue;
    if (f.borough !== null && b !== f.borough) continue;
    perDayCounts[d] += n;
    typeCounts.set(t, (typeCounts.get(t) ?? 0) + n);
    total += n;
  }
  const perHour = new Array<number>(24).fill(0);
  for (const [b, h, n] of data.hourly) if (f.borough === null || b === f.borough) perHour[h] += n;

  const perDay = perDayCounts.slice(f.from, f.to + 1).map((count, i) => ({ date: data.days[f.from + i], count }));
  const byType = [...typeCounts]
    .map(([t, count]) => ({ type: data.types[t], count, share: total ? count / total : 0 }))
    .sort((a, b) => b.count - a.count || a.type.localeCompare(b.type));
  const busiestDay = perDay.reduce<Summary["busiestDay"]>((best, d) => (!best || d.count > best.count ? d : best), null);
  return { total, perDay, perHour, byType, busiestDay, dailyAverage: perDay.length ? total / perDay.length : 0 };
}

const nf = new Intl.NumberFormat("en-US");
export const fmt = (n: number) => nf.format(Math.round(n));
export const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
export const dayLabel = (iso: string, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", opts);
export const hourLabel = (h: number) => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? "AM" : "PM"}`;
