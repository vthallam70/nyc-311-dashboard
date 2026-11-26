import { useMemo, useState } from "react";
import { fmt, pct, type TypeCount } from "../data";

type Key = "type" | "count";
const PAGE = 15;

export function TypeTable({ rows }: { rows: TypeCount[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: Key; dir: "asc" | "desc" }>({ key: "count", dir: "desc" });
  const [showAll, setShowAll] = useState(false);
  const max = rows[0]?.count ?? 1;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? rows.filter((r) => r.type.toLowerCase().includes(q)) : rows;
    const m = sort.dir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => (sort.key === "type" ? a.type.localeCompare(b.type) : a.count - b.count) * m);
  }, [rows, query, sort]);
  const visible = showAll ? filtered : filtered.slice(0, PAGE);

  const header = (key: Key, label: string, cls?: string) => {
    const active = sort.key === key;
    return (
      <th scope="col" className={cls} aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}>
        <button type="button" onClick={() => setSort({ key, dir: active && sort.dir === "desc" ? "asc" : active ? "desc" : key === "type" ? "asc" : "desc" })}>
          {label}<span aria-hidden="true" className="arrow">{active ? (sort.dir === "asc" ? "▲" : "▼") : "↕"}</span>
        </button>
      </th>
    );
  };

  return (
    <section className="card" aria-labelledby="types-h">
      <div className="table-head">
        <h2 id="types-h">Complaint types</h2>
        <label className="search">
          <span className="sr-only">Search complaint types</span>
          <input type="search" placeholder="Search complaint types" value={query} onChange={(e) => { setQuery(e.target.value); setShowAll(false); }} />
        </label>
      </div>
      <p className="note" role="status" aria-live="polite">
        {filtered.length === rows.length ? `${rows.length} complaint types` : `${filtered.length} of ${rows.length} complaint types match “${query.trim()}”`}
      </p>
      <div className="scroll">
        <table className="types">
          <thead><tr>{header("type", "Complaint type")}{header("count", "Requests", "num")}<th scope="col" className="num">Share</th></tr></thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.type}>
                <th scope="row">{r.type}</th>
                <td className="num">{fmt(r.count)}</td>
                <td className="num share"><span className="meter" style={{ width: `${(r.count / max) * 100}%` }} aria-hidden="true" />{pct(r.share)}</td>
              </tr>
            ))}
            {visible.length === 0 && <tr><td colSpan={3} className="empty">No complaint types match your search.</td></tr>}
          </tbody>
        </table>
      </div>
      {filtered.length > PAGE && (
        <button type="button" className="link" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
          {showAll ? "Show fewer" : `Show all ${filtered.length}`}
        </button>
      )}
    </section>
  );
}
