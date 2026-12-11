import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./test/browser",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: "http://127.0.0.1:4173", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "bun run start",
    url: "http://127.0.0.1:4173",
    env: {
      PORT: "4173",
      HOST: "127.0.0.1",
      NODE_ENV: "production",
      SITE_URL: "",
      ORIMETRICS_ORGANIZATION_SLUG: "example-motors",
    },
    reuseExistingServer: false,
  },
});
