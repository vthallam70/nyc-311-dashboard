import type { Dataset } from "../data";
// Totals: all 31; Bronx 17, Brooklyn 12, Unspecified 2. Noise 21, Heat 7, Parking 3. Days: 15, 10, 6.
export const fixture: Dataset = {
  meta: { source: "test", start: "2024-01-01", end: "2024-01-04", total: 31 },
  days: ["2024-01-01", "2024-01-02", "2024-01-03"],
  boroughs: ["Bronx", "Brooklyn", "Unspecified"],
  types: ["Noise", "Heat", "Parking"],
  daily: [[0, 0, 0, 10], [0, 1, 1, 5], [1, 0, 2, 3], [1, 1, 0, 7], [2, 0, 0, 4], [2, 2, 1, 2]],
  hourly: [[0, 8, 10], [1, 8, 5], [0, 20, 7], [2, 3, 9]],
};
