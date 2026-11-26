# NYC 311 Service Requests Dashboard

**Live demo: https://vthallam70.github.io/nyc-311-dashboard/**

An interactive, accessible dashboard of the **287,253** requests New Yorkers made to 311 in January 2024, built with React and TypeScript, with no chart or UI libraries.

- **Filters**: borough and an inclusive date range, kept in the URL (`?borough=Queens&from=2024-01-05`) so any view can be shared or bookmarked.
- **Key figures**: total, daily average, busiest day, top complaint.
- **Charts**: hand-built SVG bar charts (requests per day, requests by hour), drawn at the container's real pixel width so text stays crisp on phones. Each chart has a screen-reader summary and a "Show data table" disclosure with the exact numbers.
- **Complaint table**: search with a live result count announced to screen readers, sortable columns (`aria-sort`, keyboard operable), share bars, and "show all".
- **States**: loading, error with retry, and empty search results.
- **Responsive and themed**: one-column layout on phones, light and dark themes from `prefers-color-scheme`, visible focus rings, skip link, reduced-motion support.

## Quality checks (Nov 26, 2026)

| Check | Result |
|---|---|
| Vitest + Testing Library | 11/11 tests: aggregation math, borough and date filters, URL restore, search, keyboard sorting, error retry |
| axe-core (in the test suite) | 0 violations (color contrast is checked by Lighthouse instead, since jsdom has no layout) |
| Lighthouse 12, desktop | Performance 100, Accessibility 100, Best Practices 100, SEO 100 |
| Lighthouse 12, mobile (simulated slow 4G, 4x CPU) | Performance 92–95 across three runs (LCP 1.5 s, TBT 40–180 ms), Accessibility 100, Best Practices 100, SEO 100 |
| ESLint, `tsc` | clean |

Lighthouse was run locally against `vite preview` of the production build; the first mobile run after Chrome started scored lower (75) and was discarded as startup noise.

## Data

`scripts/build_data.py` asks NYC Open Data's Socrata API to count requests by day, borough and complaint type (and by hour and borough), so no individual records are downloaded. It checks that every breakdown adds up to the API's own total before writing `public/data.json` (166 KB, 45 KB gzipped). Counts are requests created, not verified incidents. The hourly chart covers the whole month; the date filter does not apply to it.

```sh
python3 scripts/build_data.py --start 2024-01-01 --end 2024-02-01 --out public/data.json
```

## Develop

```sh
npm ci
npm run dev       # http://localhost:5173/nyc-311-dashboard/
npm test
npm run build && npx vite preview
```

Every push to `main` runs lint, tests and the build in GitHub Actions, then deploys `dist/` to GitHub Pages.

## Structure

```
src/data.ts                 dataset types, summarize() aggregation, formatters
src/App.tsx                 loading/error states, URL-synced filters, layout
src/components/Filters.tsx  borough radio group, date range, reset
src/components/KpiCards.tsx key figures
src/components/BarChart.tsx accessible responsive SVG bar chart + data table
src/components/TypeTable.tsx searchable, sortable complaint table
```
