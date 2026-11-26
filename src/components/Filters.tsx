import type { Dataset, Filters as F } from "../data";

interface Props { data: Dataset; value: F; onChange: (f: F) => void }

export function Filters({ data, value, onChange }: Props) {
  const first = data.days[0], last = data.days[data.days.length - 1];
  const idx = (iso: string) => data.days.indexOf(iso);
  const options: { label: string; v: number | null }[] = [{ label: "All boroughs", v: null }, ...data.boroughs.map((b, i) => ({ label: b, v: i }))];
  const isDefault = value.borough === null && value.from === 0 && value.to === data.days.length - 1;

  return (
    <form className="filters" aria-label="Filters" onSubmit={(e) => e.preventDefault()}>
      <fieldset className="segmented">
        <legend>Borough</legend>
        {options.map((o) => (
          <label key={o.label} className={value.borough === o.v ? "on" : undefined}>
            <input type="radio" name="borough" checked={value.borough === o.v} onChange={() => onChange({ ...value, borough: o.v })} />
            {o.label}
          </label>
        ))}
      </fieldset>
      <fieldset className="dates">
        <legend>Dates</legend>
        <label>
          From
          <input type="date" min={first} max={data.days[value.to]} value={data.days[value.from]} required
            onChange={(e) => { const i = idx(e.target.value); if (i >= 0 && i <= value.to) onChange({ ...value, from: i }); }} />
        </label>
        <label>
          To
          <input type="date" min={data.days[value.from]} max={last} value={data.days[value.to]} required
            onChange={(e) => { const i = idx(e.target.value); if (i >= value.from) onChange({ ...value, to: i }); }} />
        </label>
        <button type="button" className="link" disabled={isDefault}
          onClick={() => onChange({ borough: null, from: 0, to: data.days.length - 1 })}>Reset filters</button>
      </fieldset>
    </form>
  );
}
