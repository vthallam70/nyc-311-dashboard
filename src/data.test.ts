import { describe, expect, it } from "vitest";
import { summarize } from "./data";
import { fixture } from "./test/fixture";

const all = { borough: null, from: 0, to: 2 };

describe("summarize", () => {
  it("totals every request and ranks complaint types", () => {
    const s = summarize(fixture, all);
    expect(s.total).toBe(31);
    expect(s.byType.map((t) => [t.type, t.count])).toEqual([["Noise", 21], ["Heat", 7], ["Parking", 3]]);
    expect(s.byType[0].share).toBeCloseTo(21 / 31);
    expect(s.perDay.map((d) => d.count)).toEqual([15, 10, 6]);
    expect(s.busiestDay).toEqual({ date: "2024-01-01", count: 15 });
    expect(s.dailyAverage).toBeCloseTo(31 / 3);
  });

  it("filters by borough, including the hourly profile", () => {
    const s = summarize(fixture, { ...all, borough: 0 });
    expect(s.total).toBe(17);
    expect(s.perHour[8]).toBe(10);
    expect(s.perHour[20]).toBe(7);
    expect(s.perHour.reduce((a, b) => a + b, 0)).toBe(17);
  });

  it("filters by an inclusive date range", () => {
    const s = summarize(fixture, { borough: null, from: 1, to: 2 });
    expect(s.total).toBe(16);
    expect(s.perDay).toEqual([{ date: "2024-01-02", count: 10 }, { date: "2024-01-03", count: 6 }]);
  });

  it("handles a selection with no requests", () => {
    const s = summarize(fixture, { borough: 2, from: 0, to: 1 });
    expect(s.total).toBe(0);
    expect(s.byType).toEqual([]);
    expect(s.dailyAverage).toBe(0);
  });
});
