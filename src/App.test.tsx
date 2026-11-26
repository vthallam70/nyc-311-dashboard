import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import App from "./App";
import { fixture } from "./test/fixture";

function mockFetch(ok = true) {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(JSON.stringify(fixture), { status: ok ? 200 : 500 }),
  );
}
const kpi = (label: string) => screen.getByRole("heading", { name: label }).parentElement!;
afterEach(() => vi.restoreAllMocks());

describe("App", () => {
  it("loads data and shows key figures", async () => {
    mockFetch();
    render(<App dataUrl="/data.json" />);
    expect(screen.getByRole("status")).toHaveTextContent(/Loading/);
    expect(await screen.findByRole("heading", { name: "Total requests" })).toBeInTheDocument();
    expect(kpi("Total requests")).toHaveTextContent("31");
    expect(kpi("Top complaint")).toHaveTextContent("Noise");
    expect(kpi("Busiest day")).toHaveTextContent("Jan 1");
  });

  it("filters by borough and keeps the filter in the URL", async () => {
    mockFetch();
    const user = userEvent.setup();
    render(<App dataUrl="/data.json" />);
    await user.click(await screen.findByRole("radio", { name: "Bronx" }));
    expect(kpi("Total requests")).toHaveTextContent("17");
    expect(window.location.search).toBe("?borough=Bronx");
    await user.click(screen.getByRole("button", { name: "Reset filters" }));
    expect(kpi("Total requests")).toHaveTextContent("31");
    expect(window.location.search).toBe("");
  });

  it("restores filters from a shared URL", async () => {
    window.history.replaceState(null, "", "/?borough=Brooklyn&from=2024-01-02");
    mockFetch();
    render(<App dataUrl="/data.json" />);
    expect(await screen.findByRole("radio", { name: "Brooklyn" })).toBeChecked();
    expect(kpi("Total requests")).toHaveTextContent("7");
  });

  it("searches complaint types and announces the result count", async () => {
    mockFetch();
    const user = userEvent.setup();
    render(<App dataUrl="/data.json" />);
    const search = await screen.findByRole("searchbox", { name: "Search complaint types" });
    await user.type(search, "hea");
    const table = screen.getByRole("table", { name: "" });
    expect(within(table).getAllByRole("row")).toHaveLength(2);  // header + Heat
    expect(screen.getByText(/1 of 3 complaint types match/)).toBeInTheDocument();
    await user.clear(search);
    await user.type(search, "zzz");
    expect(screen.getByText("No complaint types match your search.")).toBeInTheDocument();
  });

  it("sorts the table with the keyboard and exposes aria-sort", async () => {
    mockFetch();
    const user = userEvent.setup();
    render(<App dataUrl="/data.json" />);
    const sortByName = await screen.findByRole("button", { name: /Complaint type/ });
    const header = sortByName.closest("th")!;
    expect(header).toHaveAttribute("aria-sort", "none");
    sortByName.focus();
    await user.keyboard("{Enter}");
    expect(header).toHaveAttribute("aria-sort", "ascending");
    const firstCells = () => screen.getAllByRole("rowheader").map((c) => c.textContent);
    expect(firstCells().filter((t) => ["Heat", "Noise", "Parking"].includes(t!))).toEqual(["Heat", "Noise", "Parking"]);
    await user.keyboard("{Enter}");
    expect(header).toHaveAttribute("aria-sort", "descending");
  });

  it("shows an error with a working retry", async () => {
    const spy = mockFetch(false);
    const user = userEvent.setup();
    render(<App dataUrl="/data.json" />);
    expect(await screen.findByRole("alert")).toHaveTextContent("HTTP 500");
    spy.mockResolvedValue(new Response(JSON.stringify(fixture), { status: 200 }));
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { name: "Total requests" })).toBeInTheDocument();
  });

  it("has no axe-core accessibility violations", async () => {
    mockFetch();
    const { container } = render(<App dataUrl="/data.json" />);
    await screen.findByRole("heading", { name: "Total requests" });
    // color-contrast needs real layout, which jsdom lacks; Lighthouse checks contrast in a browser.
    const result = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });
    expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
