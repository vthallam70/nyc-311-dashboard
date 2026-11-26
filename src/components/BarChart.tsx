import { useEffect, useId, useRef, useState } from "react";
import { fmt } from "../data";

interface Bar { label: string; short: string; value: number }
interface Props { title: string; description: string; bars: Bar[]; unit: string; tickEvery?: number }

// Accessible SVG bar chart: summarized for screen readers via role="img" + aria-labelledby,
// with the full numbers available in a disclosure table below it.
export function BarChart({ title, description, bars, unit, tickEvery = 1 }: Props) {
  const id = useId();
  const [svgRef, W] = useWidth();
  const H = 220, pad = { t: 12, r: 8, b: 26, l: 44 };
  const max = Math.max(1, ...bars.map((b) => b.value));
  const step = niceStep(max);
  const top = Math.ceil(max / step) * step;
  const cw = (W - pad.l - pad.r) / Math.max(1, bars.length);
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / top);
  const peak = bars.reduce((m, b, i) => (b.value > bars[m].value ? i : m), 0);

  return (
    <figure className="card chart">
      <figcaption>
        <h2 id={`${id}-t`}>{title}</h2>
        <p id={`${id}-d`} className="note">{description}</p>
      </figcaption>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} width="100%" height={H} role="img" aria-labelledby={`${id}-t ${id}-d`}>
        {Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step).map((v) => (
          <g key={v} className="grid">
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} />
            <text x={pad.l - 6} y={y(v)} dy="0.32em" textAnchor="end">{compact(v)}</text>
          </g>
        ))}
        {bars.map((b, i) => (
          <g key={b.label}>
            <rect className={i === peak ? "bar peak" : "bar"} x={pad.l + i * cw + cw * 0.15} width={cw * 0.7}
              y={y(b.value)} height={Math.max(0, H - pad.b - y(b.value))} rx={2}>
              <title>{`${b.label}: ${fmt(b.value)} ${unit}`}</title>
            </rect>
            {i % (W < 420 ? tickEvery * 2 : tickEvery) === 0 && (
              <text className="tick" x={pad.l + i * cw + cw / 2} y={H - 8} textAnchor="middle">{b.short}</text>
            )}
          </g>
        ))}
      </svg>
      <details>
        <summary>Show data table</summary>
        <table className="mini">
          <caption className="sr-only">{title}</caption>
          <thead><tr><th scope="col">{unit === "requests" ? "Period" : "Label"}</th><th scope="col" className="num">Requests</th></tr></thead>
          <tbody>{bars.map((b) => <tr key={b.label}><th scope="row">{b.label}</th><td className="num">{fmt(b.value)}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}

// Draw at the SVG's real pixel width so text is never stretched on narrow screens.
function useWidth() {
  const ref = useRef<SVGSVGElement | null>(null);
  const [w, setW] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

function niceStep(max: number) {
  const raw = max / 4, mag = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
}
const compact = (v: number) => (v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : String(v));
