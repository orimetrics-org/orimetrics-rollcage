import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { SITE } from "@app/config/site";
import { api, installSite, site } from "./intake";

const directory = site + "/dealerships";
const branchLogo = api + "/d/north/branding/logo";
const orgLogo = api + "/branding/logo";
const audit = async (page: Page) => {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(result.violations).toEqual([]);
};
const checkWidth = async (page: Page) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
};

test.beforeEach(async ({ page }) => {
  await installSite(page, "");
  for (const logo of [branchLogo, orgLogo]) {
    await page.route(logo, (route) =>
      route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 50"><path d="M4 36 24 8h10L14 36ZM22 36 42 8h10L32 36Z" fill="#17375D"/><path d="m40 36 20-28h10L50 36Z" fill="#D79D54"/></svg>',
      }),
    );
  }
});

test("directory shows published identities, contact actions and scoped inventory", async ({
  page,
}, testInfo) => {
  await page.goto(directory);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(SITE.dealerships.title);
  await expect(page.getByText("1–6 of 7 dealerships")).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(6);
  const north = page.getByRole("article", { name: "North" });
  await expect(north.locator("img")).toHaveAttribute("src", branchLogo);
  await expect(north.getByRole("link", { name: "+593 2 555 0101" })).toHaveAttribute(
    "href",
    "tel:+59325550101",
  );
  await expect(north.getByRole("link", { name: "north@example.com" })).toHaveAttribute(
    "href",
    "mailto:north@example.com",
  );
  await expect(north.getByRole("link", { name: "WhatsApp" })).toHaveAttribute(
    "href",
    "https://wa.me/593995550101?text=" +
      encodeURIComponent("Hello North! Sales & service, please."),
  );
  const company = page.getByRole("region", { name: "Example Motors contact information" });
  await expect(company.locator("img")).toHaveAttribute("src", orgLogo);
  await expect(company.getByRole("link", { name: "Instagram" })).toHaveAttribute(
    "href",
    "https://www.instagram.com/examplemotors",
  );
  await expect(company.getByRole("link", { name: "hello@example.com" })).toBeVisible();
  await expect(page.getByRole("article", { name: "Market" }).getByRole("link")).toHaveCount(2);
  await checkWidth(page);
  await page.screenshot({ path: testInfo.outputPath("directory.png"), fullPage: true });
  await audit(page);
  await page.getByRole("link", { name: "Vehicles at Central" }).click();
  await expect(page).toHaveURL(site + "/vehicles?dealership=central");
  await expect(page.getByRole("link", { name: /View vehicle: Fixture Motors/ })).toBeVisible();
});

test("a branch profile offers directions, social accounts and dealership-specific stock", async ({
  page,
}, testInfo) => {
  await page.goto(directory);
  await page.getByRole("link", { name: "View dealership North" }).press("Enter");
  await expect(page).toHaveURL(directory + "/north");
  await expect(page.getByRole("main")).toBeFocused();
  await expect(page.locator("#site-navigation a[href='/dealerships']")).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("North");
  await expect(page.getByRole("link", { name: "View inventory" })).toHaveAttribute(
    "href",
    "/vehicles?dealership=north",
  );
  await expect(page.getByRole("link", { name: "Get directions" })).toHaveAttribute(
    "href",
    "https://www.google.com/maps/dir/?api=1&destination=" +
      encodeURIComponent("123 Example Avenue, Quito"),
  );
  for (const label of ["Facebook", "Instagram", "TikTok", "YouTube"]) {
    const handle =
      label === "TikTok" || label === "YouTube" ? "@examplemotorsnorth" : "examplemotorsnorth";
    await expect(page.getByRole("link", { name: label })).toHaveAttribute(
      "href",
      "https://www." + label.toLowerCase() + ".com/" + handle,
    );
  }
  await expect(page.getByText(/no vehicles listed/)).toBeVisible();
  await checkWidth(page);
  await page.screenshot({ path: testInfo.outputPath("profile.png"), fullPage: true });
  await audit(page);
  await page.getByRole("link", { name: "All dealerships" }).click();
  await page.getByRole("link", { name: "View dealership Central" }).click();
  await expect(page.getByRole("link", { name: "Browse all vehicles" })).toHaveAttribute(
    "href",
    "/vehicles",
  );
  await expect(page.getByRole("link", { name: "View inventory" })).toHaveAttribute(
    "href",
    "/vehicles?dealership=central",
  );
  await page.getByRole("link", { name: /View vehicle: Fixture Motors/ }).click();
  await page.locator("#dealership").getByRole("link", { name: "Central" }).click();
  await expect(page).toHaveURL(directory + "/central");
});

test("paging, logo failure and missing branch details keep navigation usable", async ({ page }) => {
  await page.route(branchLogo, (route) => route.abort());
  await page.goto(directory);
  const north = page.getByRole("article", { name: "North" });
  await expect(north.locator("img")).toHaveCount(0);
  await expect(north.getByText("N", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "More locations" }).click();
  await expect(page).toHaveURL(directory + "?offset=6");
  await expect(page.getByRole("heading", { name: "Find a location" })).toBeFocused();
  await page.getByRole("link", { name: "View dealership South" }).click();
  await expect(page).toHaveURL(directory + "/south");
  await page.reload();
  await expect(page.getByRole("link", { name: "All dealerships" })).toHaveAttribute(
    "href",
    "/dealerships?offset=6",
  );
  await page.getByRole("link", { name: "All dealerships" }).click();
  await expect(page).toHaveURL(directory + "?offset=6");
  await page.getByRole("link", { name: "Previous locations" }).click();
  await page.getByRole("link", { name: "View dealership Market" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Market");
  await expect(
    page.getByRole("region", { name: "Example Motors contact information" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "View inventory" })).toHaveAttribute(
    "href",
    "/vehicles?dealership=market",
  );
});

test("cards and profiles stay within narrow phones and tablet viewports", async ({
  page,
}, testInfo) => {
  const widths =
    testInfo.project.name === "mobile" ? [320, 360, 390] : [720, 721, 896, 897, 1024, 1280, 1920];
  for (const path of [directory, directory + "/north"]) {
    await page.goto(path);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 850 });
      await checkWidth(page);
    }
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("directory and dealership navigation use real links", async ({ page }) => {
    await page.goto(site + "/");
    await page.locator("footer").getByRole("link", { name: "Dealerships" }).click();
    await page.getByRole("link", { name: "More locations" }).click();
    await page.getByRole("link", { name: "View dealership South" }).click();
    await expect(page.getByRole("link", { name: "south@example.com" })).toHaveAttribute(
      "href",
      "mailto:south@example.com",
    );
    await page.getByRole("link", { name: "View inventory" }).click();
    await expect(page).toHaveURL(site + "/vehicles?dealership=south");
  });
});
