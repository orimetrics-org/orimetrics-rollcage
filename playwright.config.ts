import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./test/browser",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: "http://127.0.0.1:4173", trace: "retain-on-failure" },
  projects: [
    {
      name: "desktop",
      testIgnore: ["**/components.spec.ts", "**/states.spec.ts", "**/showroom.spec.ts"],
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      testIgnore: ["**/components.spec.ts", "**/states.spec.ts", "**/showroom.spec.ts"],
      use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 },
    },
    {
      name: "components-desktop",
      testMatch: ["**/components.spec.ts", "**/states.spec.ts", "**/showroom.spec.ts"],
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        baseURL: "http://127.0.0.1:5174",
      },
    },
    {
      name: "components-mobile",
      testMatch: ["**/components.spec.ts", "**/states.spec.ts", "**/showroom.spec.ts"],
      use: {
        ...devices["Pixel 7"],
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 1,
        baseURL: "http://127.0.0.1:5174",
      },
    },
  ],
  webServer: [
    {
      command: "node test/inventory.mjs",
      url: "http://127.0.0.1:4175/health",
      reuseExistingServer: false,
    },
    {
      command:
        "node --import ./test/hosted.mjs node_modules/@react-router/serve/dist/cli.js ./build/server/index.js",
      url: "http://127.0.0.1:4174/robots.txt",
      env: {
        PORT: "4174",
        HOST: "127.0.0.1",
        NODE_ENV: "production",
        SITE_URL: "https://dealer.example",
        ORIMETRICS_INQUIRIES_ENABLED: "true",
        ORIMETRICS_APPRAISALS_ENABLED: "true",
        ORIMETRICS_ORGANIZATION_SLUG: "example-motors",
        ORIMETRICS_LOCAL_API: "",
        ORIMETRICS_INDEXING_ENABLED: "true",
        ORIMETRICS_HTTPS_PROXY: "true",
      },
      reuseExistingServer: false,
    },
    {
      command: "bun run start",
      url: "http://127.0.0.1:4173",
      env: {
        PORT: "4173",
        HOST: "127.0.0.1",
        NODE_ENV: "production",
        SITE_URL: "",
        ORIMETRICS_ORGANIZATION_SLUG: "",
      },
      reuseExistingServer: false,
    },
    {
      command: "bun run dev --port 5174 --strictPort",
      url: "http://127.0.0.1:5174/dev/components",
      env: { NODE_ENV: "development", SITE_URL: "", ORIMETRICS_ORGANIZATION_SLUG: "" },
      reuseExistingServer: false,
    },
  ],
});
