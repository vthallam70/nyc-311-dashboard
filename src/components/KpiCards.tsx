import { dayLabel, fmt, pct, type Summary } from "../data";

export function KpiCards({ s }: { s: Summary }) {
  const top = s.byType[0];
  const cards = [
    { label: "Total requests", value: fmt(s.total), note: `${s.perDay.length} day${s.perDay.length === 1 ? "" : "s"}` },
    { label: "Daily average", value: fmt(s.dailyAverage), note: "requests per day" },
    { label: "Busiest day", value: s.busiestDay ? dayLabel(s.busiestDay.date, { weekday: "short", month: "short", day: "numeric" }) : "–", note: s.busiestDay ? `${fmt(s.busiestDay.count)} requests` : "" },
    { label: "Top complaint", value: top?.type ?? "–", note: top ? `${pct(top.share)} of requests` : "" },
  ];
  return (
    <section className="kpis" aria-label="Key figures">
      {cards.map((c) => (
        <div className="card kpi" key={c.label}>
          <h2>{c.label}</h2>
          <p className="value">{c.value}</p>
          <p className="note">{c.note}</p>
        </div>
      ))}
    </section>
  );
}
