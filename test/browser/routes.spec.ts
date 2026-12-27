import { expect, test } from "@playwright/test";
import { SITE } from "@app/config/site";

import { isLocalApi, parseEnvironment } from "@app/config/environment";
import { routeErrorContent } from "@app/routing/errors";

test("unknown pages return HTTP 404 with a safe, usable fallback", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist");

  expect(response?.status()).toBe(404);
  expect(response?.headers()["cache-control"]).toBe("no-store");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await page.getByRole("link", { name: "Return home", exact: true }).click();
  await expect(page).toHaveURL("/");
});

test("navigation works with browser history and moves focus to content", async ({ page }) => {
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open navigation" });
  if (await menu.isVisible()) {
    await menu.click();
  }
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Vehicles" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Vehicles will be available soon",
  );
  await expect(page.getByRole("main")).toBeFocused();
  await expect(
    page.locator("#site-navigation").getByRole("link", { name: "Vehicles", includeHidden: true }),
  ).toHaveAttribute("aria-current", "page");
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(SITE.home.title);
});

test("keyboard visitors can skip navigation", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});

test("unconnected inventory and dealership pages report unavailable", async ({ request }) => {
  for (const path of [
    "/vehicles",
    "/vehicles/sample-listing",
    "/sell",
    "/dealerships",
    "/dealerships/north",
  ]) {
    const response = await request.get(path);

    expect(response.status()).toBe(503);
    expect(response.headers()["cache-control"]).toBe("no-store");
    expect(response.headers()["x-robots-tag"]).toBe("noindex, nofollow");
  }
});

test("the unfinished template tells crawlers not to index it", async ({ request }) => {
  const response = await request.get("/robots.txt");

  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("text/plain");
  expect(await response.text()).toBe("User-agent: *\nDisallow: /\n");
});

test("Engine integration requires a loopback origin and explicit port", () => {
  expect(isLocalApi("http://127.0.0.1:3000")).toBe(true);
  expect(isLocalApi("http://localhost:4175")).toBe(true);
  for (const value of [
    "",
    "http://localhost",
    "http://localhost:0",
    "http://localhost:65536",
    "https://eng.orimetrics.com",
    "http://localhost.example.com:3000",
    "http://127.0.0.1:3000/api",
    "http://a@localhost:3000",
  ]) {
    expect(isLocalApi(value)).toBe(false);
  }
});

test("configuration accepts an optional trusted origin and rejects unsafe values", () => {
  expect(parseEnvironment({})).toEqual({
    indexingEnabled: false,
    inquiryOrigin: null,
    appraisalOrigin: null,
    siteOrigin: null,
    organizationSlug: null,
  });
  expect(
    parseEnvironment({
      SITE_URL: "https://Cars.Example.com/",
      ORIMETRICS_ORGANIZATION_SLUG: "example-motors",
    }),
  ).toEqual({
    indexingEnabled: false,
    inquiryOrigin: null,
    appraisalOrigin: null,
    siteOrigin: "https://cars.example.com",
    organizationSlug: "example-motors",
  });

  for (const siteUrl of [
    "http://cars.example.com",
    "https://cars.example.com/path",
    "https://user:secret@cars.example.com",
    "https://cars.example.com?x=1",
    "not a URL",
    "https://*.example.com",
    "https://127.0.0.1",
    "https://preview.localhost",
    "https://example.com/path/..",
    "https://example.com?",
    "https://example.com:8080",
  ]) {
    expect(() => parseEnvironment({ SITE_URL: siteUrl })).toThrow("SITE_URL");
  }

  for (const slug of ["../another", "a/b", "a%2Fb", ".", "..", "a b"]) {
    expect(() => parseEnvironment({ ORIMETRICS_ORGANIZATION_SLUG: slug })).toThrow("public slug");
  }
});

test("only an explicit opt-in with a slug and HTTPS site enables inquiry configuration", () => {
  const site = {
    SITE_URL: "https://dealer.example",
    ORIMETRICS_ORGANIZATION_SLUG: "example-motors",
  };
  const enabled = { ORIMETRICS_INQUIRIES_ENABLED: "true" };
  const inquiries = parseEnvironment({ ...site, ...enabled });
  expect(inquiries.inquiryOrigin).toBe(site.SITE_URL);
  expect(inquiries.appraisalOrigin).toBeNull();
  const appraisals = parseEnvironment({ ...site, ORIMETRICS_APPRAISALS_ENABLED: "true" });
  expect(appraisals.appraisalOrigin).toBe(site.SITE_URL);
  expect(appraisals.inquiryOrigin).toBeNull();
  expect(
    parseEnvironment({ ...site, ORIMETRICS_INQUIRIES_ENABLED: "false" }).inquiryOrigin,
  ).toBeNull();
  expect(parseEnvironment({ ...enabled, SITE_URL: site.SITE_URL }).inquiryOrigin).toBeNull();
  expect(
    parseEnvironment({
      ...enabled,
      ORIMETRICS_ORGANIZATION_SLUG: site.ORIMETRICS_ORGANIZATION_SLUG,
    }).inquiryOrigin,
  ).toBeNull();
});

test("unexpected error details cannot become visitor-facing copy", () => {
  const content = routeErrorContent(new Error("secret connection information"));

  expect(content.title).toBe("We couldn't load this page");
  expect(JSON.stringify(content)).not.toContain("secret");
});

test("public search preserves intent and reports unavailable inventory", async ({
  page,
  request,
}, testInfo) => {
  await page.goto("/");
  const search = page.getByRole("searchbox", { name: "What are you looking for?" });
  await expect(search).toHaveAccessibleDescription(SITE.home.availability);
  const availability = page.getByText(SITE.home.availability, { exact: true });
  await expect(availability).toBeVisible();
  const hintBounds = await availability.boundingBox();
  const searchBounds = await search.boundingBox();
  if (!hintBounds || !searchBounds) {
    throw new Error("Search and its availability explanation must be rendered.");
  }
  expect(hintBounds.y + hintBounds.height).toBeLessThanOrEqual(searchBounds.y);
  await search.fill("Mazda CX-30");
  await page.getByRole("button", { name: "Search vehicles", exact: true }).click();
  await expect(page).toHaveURL(/\/vehicles\?q=Mazda\+CX-30/);
  await expect(
    page.getByRole("heading", { name: "Vehicles will be available soon", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("We can’t search for “Mazda CX-30” yet.", { exact: false }),
  ).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("unavailable-search.png"), fullPage: true });
  expect((await request.get("/vehicles?q=Mazda+CX-30")).status()).toBe(503);
  await page.getByRole("link", { name: "Edit your search" }).click();
  await expect(search).toHaveValue("Mazda CX-30");
  await expect(search).toBeFocused();
  await page.reload();
  await expect(search).toHaveValue("Mazda CX-30");
  await page.getByRole("link", { name: "New vehicles", exact: true }).click();
  await expect(page).toHaveURL(/\/vehicles\?condition=new/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "New vehicles will be available soon",
  );
  await expect(page.getByRole("article")).toHaveCount(0);
});

test("public search also works without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4173/");
  const search = page.getByRole("searchbox", { name: "What are you looking for?" });
  await expect(search).toHaveAccessibleDescription(SITE.home.availability);
  const availability = page.getByText(SITE.home.availability, { exact: true });
  await expect(availability).toBeVisible();
  const hintBounds = await availability.boundingBox();
  const searchBounds = await search.boundingBox();
  if (!hintBounds || !searchBounds) {
    throw new Error("Search and its availability explanation must be rendered.");
  }
  expect(hintBounds.y + hintBounds.height).toBeLessThanOrEqual(searchBounds.y);
  await search.fill("SUV");
  await page.getByRole("button", { name: "Search vehicles", exact: true }).click();
  await expect(page).toHaveURL(/\/vehicles\?q=SUV/);
  await expect(
    page.getByRole("heading", { name: "Vehicles will be available soon", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("We can’t search for “SUV” yet.", { exact: false })).toBeVisible();
  await page.getByRole("link", { name: "Edit your search" }).click();
  await expect(search).toHaveValue("SUV");
  for (const label of ["Used vehicles", "New vehicles"]) {
    await page.getByRole("link", { name: label, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      `${label} will be available soon`,
    );
    await page.getByRole("link", { name: "Return home", exact: true }).click();
  }
  await context.close();
});

test("quick searches acknowledge vehicle condition without claiming availability", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  for (const condition of ["used", "new"]) {
    const label = condition === "used" ? "Used vehicles" : "New vehicles";
    await page.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(`/vehicles?condition=${condition}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      `${label} will be available soon`,
    );
    await expect(
      page.getByText("no availability has been checked", { exact: false }),
    ).toBeVisible();
    await expect(page.getByRole("main")).toBeFocused();
    await expect(page.getByRole("article")).toHaveCount(0);
    const response = await page.reload();
    expect(response?.status()).toBe(503);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      `${label} will be available soon`,
    );
    await page.screenshot({
      path: testInfo.outputPath(`${condition}-unavailable.png`),
      fullPage: true,
    });
    await page.getByRole("link", { name: "Return home", exact: true }).click();
  }
});

test("unavailable search acknowledges condition and safely ignores unrecognized conditions", async ({
  page,
}) => {
  await page.goto("/vehicles?condition=used&q=Mazda");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Used vehicles will be available soon",
  );
  await expect(page.getByText("We can’t search for “Mazda” yet.", { exact: false })).toBeVisible();
  await page.getByRole("link", { name: "Edit your search" }).click();
  await expect(page.getByRole("searchbox", { name: "What are you looking for?" })).toHaveValue(
    "Mazda",
  );

  await page.goto("/vehicles?condition=%3Cunknown%3E");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Vehicles will be available soon",
  );
  await expect(page.getByRole("main")).not.toContainText("<unknown>");
  await expect(page.getByRole("link", { name: "Return home", exact: true })).toBeVisible();
});

test("unavailable search safely presents long and special-character queries", async ({ page }) => {
  const query = '<SUV & "hybrid">' + "x".repeat(105);
  await page.goto("/vehicles?" + new URLSearchParams({ q: query }));
  await expect(
    page.getByText(`We can’t search for “${query}” yet.`, { exact: false }),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(
    false,
  );
  await page.getByRole("link", { name: "Edit your search" }).click();
  await expect(page.getByRole("searchbox", { name: "What are you looking for?" })).toHaveValue(
    query,
  );
});
