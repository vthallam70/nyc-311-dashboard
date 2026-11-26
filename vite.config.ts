/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Served from https://vthallam70.github.io/nyc-311-dashboard/
export default defineConfig({
  base: "/nyc-311-dashboard/",
  plugins: [react()],
  test: { environment: "jsdom", setupFiles: ["./src/test/setup.ts"], globals: false },
});
