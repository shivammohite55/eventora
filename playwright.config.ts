import { defineConfig, devices } from "@playwright/test"

/**
 * Tests run against the production build: run `npm run build` first, then
 * `npx playwright test`. The config starts `vite preview` on port 4173.
 * The app is built with base "/eventora/" (GitHub Pages serves it at
 * shivammohite55.github.io/eventora/), so the preview serves it under
 * /eventora/ too — hence the baseURL below.
 */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://localhost:4173/eventora/",
    trace: "on-first-retry",
  },
  webServer: {
    command: "npm run preview -- --port 4173 --strictPort",
    port: 4173,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
  projects: [
    {
      name: "chromium",
      testMatch: ["planner.spec.ts", "auth.spec.ts", "phase4.spec.ts"],
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile",
      testMatch: "mobile.spec.ts",
      use: { ...devices["iPhone 15"] },
    },
    {
      name: "reduced-motion",
      testMatch: "reduced-motion.spec.ts",
      use: { ...devices["Desktop Chrome"], reducedMotion: "reduce" },
    },
  ],
})
