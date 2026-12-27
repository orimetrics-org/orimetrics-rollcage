import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { cardSpecifications } from "@app/config/cardSpecifications";
import { SITE } from "@app/config/site";
import { api, vehiclePhoto } from "./intake";

test.use({ baseURL: "http://127.0.0.1:4174" });

const photoBase = api + "/vehicles/gallery/photos/";
const openGalleryListing = async (page: Page) => {
  await page.route(photoBase + "**", (route) => route.fulfill(vehiclePhoto("hero-suv")));
  await page.goto("/vehicles/gallery");
  return page.getByRole("region", { name: "Vehicle photos" });
};

test("cards prioritize comparable specifications and keep zero mileage", () => {
  const specs = cardSpecifications({
    bodyStyle: "Sedan",
    fuelType: "Electric",
    transmission: " ",
    mileageKm: 0,
    color: null,
    year: 2026,
  });
  expect(specs.map(({ value }) => value)).toEqual(["2026", "0 km", "Electric"]);
  expect(
    cardSpecifications({
      brand: "Northline",
      modelYear: 2025,
      odometerValue: "12300",
      odometerUnit: "mi",
      transmission: "Manual",
    }).map(({ value }) => value),
  ).toEqual(["2025", "12,300 mi", "Manual"]);
  expect(cardSpecifications({ odometerValue: 0, odometerUnit: null })).toMatchObject([
    { label: "Mileage", value: "0" },
  ]);
  expect(cardSpecifications({ mileageKm: "12,300 km", bodyStyle: "Sedan" })).toMatchObject([
    { label: "Mileage", value: "12,300 km" },
    { label: "Body style", value: "Sedan" },
  ]);
});

test("legacy links redirect only for the configured organization", async ({ request }) => {
  const correct = await request.get("/o/example-motors/vehicles/sample-listing?utm_source=qr", {
    maxRedirects: 0,
  });
  const foreign = await request.get("/o/another-company/vehicles/sample-listing", {
    maxRedirects: 0,
  });
  const invalid = await request.get("/o/example-motors/vehicles/invalid%2Fslug", {
    maxRedirects: 0,
  });

  expect(correct.status()).toBe(308);
  expect(correct.headers().location).toBe("/vehicles/sample-listing?utm_source=qr");
  expect(foreign.status()).toBe(404);
  expect(await foreign.text()).toContain("Page not found");
  expect(invalid.status()).toBe(404);
});

const brand = "brand=r%26d+motors";
const vehicleType = "vehicleType=coup%C3%A9";

test("home features published vehicles and links to inventory by brand and type", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  const featured = page.getByRole("region", { name: SITE.home.featuredTitle });
  await expect(featured.getByRole("article")).toHaveCount(1);
  const brands = page.getByRole("region", { name: SITE.home.brandTitle });
  const types = page.getByRole("region", { name: SITE.home.typeTitle });
  const make = brands.getByRole("link", { name: "R&D Motors", exact: true });
  const coupe = types.getByRole("link", { name: "Coupé", exact: true });
  await expect(make).toHaveAccessibleDescription("1 vehicle");
  await expect(coupe).toHaveAccessibleDescription("1 vehicle");
  const appraisal = page.getByRole("region", { name: SITE.home.sellTitle });
  await appraisal.scrollIntoViewIfNeeded();
  await appraisal.locator("img").evaluate((photo: HTMLImageElement) => photo.decode());
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: testInfo.outputPath("connected-home.png"), fullPage: true });
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(result.violations).toEqual([]);
  await make.press("Enter");
  await expect(page).toHaveURL("/vehicles?" + brand);
  await expect(page.getByRole("link", { name: "Clear brand R&D Motors" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.goBack();
  await coupe.click();
  await expect(page).toHaveURL("/vehicles?" + vehicleType);
  await expect(page.getByRole("link", { name: "Clear vehicle type Coupé" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(1);
  for (const key of ["brand", "vehicleType"]) {
    await page.goto("/vehicles?" + key + "=unknown");
    await expect(page.getByRole("heading", { name: "No vehicles match" })).toBeVisible();
    await expect(page.getByText("unknown", { exact: false })).toBeVisible();
    await page.getByRole("link", { name: "Clear filters" }).click();
    await expect(page).toHaveURL("/vehicles");
    expect((await page.goto("/vehicles?" + key + "=" + "x".repeat(501)))?.status()).toBe(400);
  }
});

test.describe("discovery without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("facet values survive search, condition changes and paging", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "R&D Motors", exact: true }).click();
    await expect(page).toHaveURL("/vehicles?" + brand);
    const facets = brand + "&" + vehicleType;
    await page.goto("/vehicles?" + facets + "&offset=12");
    await expect(page).toHaveURL("/vehicles?" + facets);
    await expect(page.getByRole("article")).toHaveCount(1);
    await page.getByRole("searchbox").fill("multiple");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL("/vehicles?q=multiple&" + facets);
    await page.getByRole("link", { name: "Used", exact: true }).click();
    const prefix = "/vehicles?q=multiple&condition=used&";
    await expect(page).toHaveURL(prefix + facets);
    await page.getByRole("link", { name: "Next page" }).click();
    await expect(page).toHaveURL(prefix + facets + "&offset=12");
    await page.getByRole("link", { name: "Clear brand" }).click();
    await expect(page).toHaveURL(prefix + vehicleType);
    await page.getByRole("link", { name: "Clear vehicle type" }).click();
    await expect(page).toHaveURL("/vehicles?q=multiple&condition=used");
  });
});

test("published listings work without JavaScript, including QR links and public contacts", async ({
  browser,
}) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    baseURL: "http://127.0.0.1:4174",
  });
  try {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    expect(response?.headers()["cache-control"]).toBe("no-store");
    await expect(page.getByText("USD 12,950.50")).toBeVisible();
    await page.getByRole("link", { name: "View vehicle: Fixture Motors 2026" }).click();
    await expect(page.getByText("One previous owner")).toBeVisible();
    await expect(page.getByText("0", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "+593 12345" })).toHaveAttribute(
      "href",
      "tel:+59312345",
    );
    expect((await page.goto("/o/example-motors/vehicles/sample-listing"))?.status()).toBe(200);

    await page.goto("/vehicles?condition=used&offset=12");
    await page.getByRole("searchbox", { name: "Search vehicles" }).fill("Coupe & SUV");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL("/vehicles?q=Coupe+%26+SUV&condition=used");
    await page.getByRole("link", { name: "All", exact: true }).click();
    await expect(page).toHaveURL("/vehicles?q=Coupe+%26+SUV");

    const gallery = await openGalleryListing(page);
    await expect(page.locator("time")).toHaveAttribute("datetime", "2026-01-01T00:00:00Z");
    await expect(page.locator("time")).toHaveText("Listed Jan 1, 2026");
    for (const [index, photo] of ["front", "rear", "cabin"].entries()) {
      const link = gallery.getByRole("link", { name: `Show photo ${index + 1}`, exact: true });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", photoBase + photo + "?variant=gallery");
      await expect(link.locator("img")).toHaveAttribute(
        "src",
        photoBase + photo + "?variant=thumbnail",
      );
    }
  } finally {
    await page.close();
  }
});

test("cards use the cover description and vehicle pages offer a voluntary WhatsApp chat", async ({
  page,
}, testInfo) => {
  await page.route(api + "/vehicles/*/photos/**", (route) =>
    route.fulfill(vehiclePhoto("hero-suv")),
  );
  await page.goto("/vehicles?q=catalog");
  await expect(page.getByAltText("Northline Summit from the front")).toHaveAttribute(
    "src",
    api + "/vehicles/summit/photos/front?variant=card",
  );
  await page.getByRole("link", { name: "View vehicle: Northline Summit" }).click();
  const chat = page.getByRole("link", { name: "Chat on WhatsApp" });
  await expect(chat).toBeVisible();
  await expect(chat).toHaveAttribute("target", "_blank");
  await expect(chat).toHaveAttribute("rel", "noopener noreferrer");
  await expect(chat).toHaveAttribute(
    "href",
    "https://wa.me/593995550101?text=" +
      encodeURIComponent("Hello North! Sales & service, please."),
  );
  await expect(page.locator("time")).toHaveText("Listed May 4, 2026");
  await page.screenshot({ path: testInfo.outputPath("vehicle-contact.png"), fullPage: true });
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(result.violations).toEqual([]);
  await page.setViewportSize({ width: 320, height: 600 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("listing gallery starts on the cover and restores focus after expanded viewing", async ({
  page,
}, testInfo) => {
  const gallery = await openGalleryListing(page);
  const expand = gallery.getByRole("button", { name: "Expand photo" });
  await expect(expand).toBeVisible();
  await expect(gallery.getByAltText("Front view")).toBeVisible();
  await expect(page.getByRole("link", { name: "sales@example.com" })).toHaveAttribute(
    "href",
    "mailto:sales@example.com",
  );
  await page.screenshot({ path: testInfo.outputPath("listing.png"), fullPage: true });

  await gallery.getByRole("button", { name: "Next photo" }).click();
  await expect(gallery.getByAltText("Rear view")).toBeVisible();
  await gallery.getByRole("button", { name: "Previous photo" }).click();
  await expect(gallery.getByAltText("Front view")).toBeVisible();
  await gallery.getByRole("link", { name: "Show photo 3" }).click();
  await expand.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Vehicle photos" });
  await expect(dialog.getByRole("button", { name: "Close gallery" })).toBeVisible();
  await expect(dialog.getByAltText("Cabin view")).toBeVisible();
  await expect(dialog.getByAltText("Cabin view")).toHaveAttribute(
    "src",
    photoBase + "cabin?variant=gallery",
  );
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(result.violations).toEqual([]);
  await page.keyboard.press("ArrowLeft");
  await expect(dialog.getByAltText("Rear view")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByAltText("Cabin view")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(expand).toBeFocused();

  await page.setViewportSize({ width: 320, height: 840 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Northline Grand Touring SUV AWD Limited Edition",
  );
  await expect(page.getByText("Midnight blue leather with contrast stitching")).toBeVisible();
  await expect(page.getByText("Color", { exact: true })).toHaveCount(0);
  await page.getByRole("link", { name: "Contact dealership" }).click();
  await expect(page.locator("#dealership")).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("inventory presents the published card and fallback with accessible controls", async ({
  page,
}, testInfo) => {
  await page.goto("/vehicles?condition=used");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Used vehicles");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText("1 result");
  const card = page.getByRole("article");
  await expect(
    card.getByRole("link", { name: "View vehicle: Fixture Motors 2026" }),
  ).toHaveAccessibleDescription("USD 12,950.50");
  await expect(card.getByRole("listitem")).toHaveText(["Year 2026", "Mileage 0 km"]);
  await expect(card.getByText("Photo unavailable")).toBeVisible();
  await expect(card.getByText("Reserved", { exact: false })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => window.innerWidth),
  );
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(result.violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("inventory.png"), fullPage: true });
});

test("search, filters and paging distinguish empty results from outages", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox").fill("empty");
  await page.getByRole("button", { name: "Search vehicles" }).click();
  await expect(page.getByText("0 results")).toBeVisible();
  await expect(page.getByRole("heading", { name: "No vehicles match" })).toBeVisible();
  await page.goto("/vehicles?q=multiple&condition=used");
  await page.getByRole("link", { name: "Next page" }).click();
  await expect(page).toHaveURL("/vehicles?q=multiple&condition=used&offset=12");
  await expect(page.getByRole("link", { name: "Previous page" })).toHaveAttribute(
    "href",
    "/vehicles?q=multiple&condition=used&offset=0",
  );
  const conditions = page.getByRole("navigation", { name: "Vehicle condition" });
  await expect(conditions.getByRole("link", { name: "Used" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await conditions.getByRole("link", { name: "New" }).click();
  await expect(page).toHaveURL("/vehicles?q=multiple&condition=new");
  await expect(conditions.getByRole("link", { name: "New" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.getByRole("searchbox")).toHaveValue("multiple");
  await expect(page.getByText("0 results")).toBeVisible();
  await page.getByRole("link", { name: "Clear filters" }).click();
  await expect(page).toHaveURL("/vehicles");
  await expect(conditions.getByRole("link", { name: "All" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.getByRole("searchbox")).toHaveValue("");
  expect((await page.goto("/vehicles?q=offline"))?.status()).toBe(503);
  await expect(page.getByText("We couldn’t load the collection")).toBeVisible();
  expect(await page.content()).not.toContain("sensitive backend failure");
  expect((await page.goto("/vehicles/missing"))?.status()).toBe(404);
  expect((await page.goto("/vehicles?offset=-1"))?.status()).toBe(400);
});

test("inventory retries wait for the API and keep the exact search", async ({ page }, testInfo) => {
  const path = "/vehicles?q=limited&brand=crest&brand=northline&sort=price_asc";
  await page.clock.install();
  const response = await page.goto(path);
  expect(response?.status()).toBe(503);
  expect(response?.headers()["retry-after"]).toBe("3");
  const retry = page.getByRole("link", { name: /^Try again/ });
  await expect(retry).toHaveAttribute("href", path);
  await expect(retry).toBeDisabled();
  await page.clock.fastForward(3500);
  await expect(retry).toBeEnabled();
  await page.screenshot({ path: testInfo.outputPath("retry.png") });
  const retried = page.waitForResponse((res) => new URL(res.url()).pathname === "/vehicles.data");
  await retry.focus();
  await page.keyboard.press("Enter");
  expect((await retried).status()).toBe(503);
  await expect(retry).toBeDisabled();
  await expect(page).toHaveURL(path);
  await page.clock.fastForward(3500);
  await expect(retry).toBeEnabled();
});

test("a sold detail stays readable and foreign data fails closed", async ({ page }) => {
  expect((await page.goto("/vehicles/sold"))?.status()).toBe(200);
  await expect(page.getByText("Sold", { exact: true })).toBeVisible();
  await expect(page.getByText("Photo unavailable")).toBeVisible();
  await expect(page.getByRole("button", { name: /^(Previous|Next|Expand) photo/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /^Show photo/ })).toHaveCount(0);
  await expect(page.getByText(/12,?950\.50/u)).toHaveCount(0);
  await expect(page.locator('a[href^="tel:"], a[href^="mailto:"]')).toHaveCount(0);
  expect((await page.goto("/vehicles/wrong"))?.status()).toBe(503);
  expect(await page.content()).not.toContain("Foreign dealership");
});
