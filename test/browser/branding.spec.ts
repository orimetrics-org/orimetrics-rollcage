import { expect, test, type Page } from "@playwright/test";
import { DEFAULT_NAME, SITE } from "@app/config/site";
import { brandStyles } from "@theme/branding";
import { api, installSite, reply, site } from "./intake";
import { change, choose, endpoint, form, sell } from "./appraisal";

const company = api + "/branding/logo";
const north = api + "/d/north/branding/logo";
const siteName = SITE.name === DEFAULT_NAME ? "Example Motors" : SITE.name;
const overrides = { header: SITE.logoSrc, footer: SITE.footerLogoSrc ?? SITE.logoSrc };

const installBrands = async (page: Page) => {
  await installSite(page, "fixture-appraisal");
  await page.route(company, (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><path d="M2 46 25 12h13L15 46Z" fill="#11253F"/><path d="M22 46 45 12h13L35 46Z" fill="#749CD1"/></svg>',
    }),
  );
  await page.route(north, (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="50"><path d="M4 43 28 7h13L17 43Z" fill="#D79D54"/><text x="45" y="39" font-family="sans-serif" font-weight="bold" font-size="40" fill="#17375D">NORTH</text></svg>',
    }),
  );
};

const checkBrand = async (page: Page, logo: string) => {
  const branch = logo === north;
  if (SITE.usePublicColors) {
    await expect(page.locator("html")).toHaveCSS("--color-inverse", branch ? "#17375d" : "#11253f");
    await expect(page.locator("html")).toHaveCSS("--brand-accent", branch ? "#D79D54" : "#749CD1");
  } else {
    await expect(page.locator("html")).not.toHaveAttribute("data-branded");
  }
  for (const [area, local] of Object.entries(overrides)) {
    const identity = page
      .locator(area)
      .getByRole("link", { name: siteName + " home", exact: true });
    await expect(identity.locator("img")).toHaveAttribute("src", local ?? logo);
    await expect(identity.locator("img")).toHaveAttribute("referrerpolicy", "no-referrer");
    await expect(identity.getByText(siteName, { exact: true })).toBeVisible({
      visible: !local && !branch,
    });
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
};

test("the company mark and branch wordmark follow client navigation and filtered stock", async ({
  page,
}, testInfo) => {
  await installBrands(page);
  await page.goto(site + "/");
  await checkBrand(page, company);
  await page.screenshot({ path: testInfo.outputPath("branded.png") });
  await page.locator("footer").getByRole("link", { name: "Dealerships" }).click();
  await page.getByRole("link", { name: "View dealership North" }).click();
  await checkBrand(page, north);
  await page.screenshot({ path: testInfo.outputPath("wordmark.png") });
  await page.getByRole("link", { name: "View inventory" }).click();
  await expect(page).toHaveURL(site + "/vehicles?dealership=north");
  await checkBrand(page, north);
  await page.locator("footer").getByRole("link", { name: "Our vehicles" }).click();
  await checkBrand(page, company);
});

test("selecting an appraisal location applies its brand until the selection is cleared", async ({
  page,
}) => {
  await installBrands(page);
  await page.route(endpoint("north") + "/form", (route) => reply(route, form("north")));
  await page.goto(sell);
  await checkBrand(page, company);
  await choose(page).click();
  await checkBrand(page, north);
  await expect(page.getByLabel("Make (required)")).toBeVisible();
  await change(page).click();
  await checkBrand(page, company);
});

test("failed logos show initials and unconfigured sites retain the default theme", async ({
  page,
}) => {
  await installSite(page, "");
  for (const local of Object.values(overrides)) {
    if (local) {
      await page.route(new URL(local, site).href, (route) => route.abort());
    }
  }
  await page.goto(site + "/vehicles/summit");
  for (const area of ["header", "footer"]) {
    const identity = page
      .locator(area)
      .getByRole("link", { name: siteName + " home", exact: true });
    await expect(identity.locator('[aria-hidden="true"]')).toHaveText(/\S/u);
    await expect(identity.getByText(siteName, { exact: true })).toBeVisible();
    await expect(identity.locator("img")).toHaveCount(0);
  }
  await page.unrouteAll({ behavior: "wait" });
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-branded");
  await expect(page.locator("html")).not.toHaveAttribute("style");
});

const luminance = (hex: string) => {
  const channels = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r = 0, g = 0, b = 0] = channels.map((v) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
  );
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
};

test("partial and extreme palettes keep text readable on actions, highlights and dark surfaces", () => {
  const colors = [
    null,
    "#ffffff",
    "#000000",
    "#ffff00",
    "#00ff00",
    "#0000ff",
    "#ff0055",
    "#777777",
  ];
  for (const primary of colors) {
    for (const accent of colors) {
      const tones = brandStyles({ name: "Brand", logo: null, primary, accent });
      if (!primary && !accent) {
        expect(tones).toBeUndefined();
        continue;
      }
      if (!tones) {
        throw new Error("Missing palette");
      }
      const dark = luminance(tones["--color-inverse"]) + 0.05;
      const action = luminance(tones["--color-accent"]) + 0.05;
      const light = luminance(tones["--color-highlight"]) + 0.05;
      expect(1.05 / action).toBeGreaterThanOrEqual(4.5);
      expect(light / action).toBeGreaterThanOrEqual(4.5);
      expect(light / dark).toBeGreaterThanOrEqual(4.5);
    }
  }
});
