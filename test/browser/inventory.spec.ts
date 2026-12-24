import { expect, test } from "@playwright/test";

test.use({ baseURL: "http://127.0.0.1:4174" });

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
    await expect(page.getByText("USD 12950.50")).toBeVisible();
    await page.getByRole("link", { name: "View vehicle: Fixture Motors 2026" }).click();
    await expect(page.getByText("One previous owner")).toBeVisible();
    await expect(page.getByText("0", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "+593 12345" })).toHaveAttribute(
      "href",
      "tel:+59312345",
    );
    expect((await page.goto("/o/example-motors/vehicles/sample-listing"))?.status()).toBe(200);
  } finally {
    await page.close();
  }
});
test("search, filters and paging distinguish empty results from outages", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox").fill("empty");
  await page.getByRole("button", { name: "Search vehicles" }).click();
  await expect(page.getByText("0 results")).toBeVisible();
  await page.goto("/vehicles?q=multiple&condition=used");
  await page.getByRole("link", { name: "Next page" }).click();
  await expect(page).toHaveURL("/vehicles?q=multiple&condition=used&offset=12");
  await expect(page.getByRole("link", { name: "Previous page" })).toBeVisible();
  await page.goto("/vehicles?condition=new");
  await expect(page.getByText("0 results")).toBeVisible();
  expect((await page.goto("/vehicles?q=offline"))?.status()).toBe(503);
  await expect(page.getByText("We couldn’t load the collection")).toBeVisible();
  expect(await page.content()).not.toContain("sensitive backend failure");
  expect((await page.goto("/vehicles/missing"))?.status()).toBe(404);
  expect((await page.goto("/vehicles?offset=-1"))?.status()).toBe(400);
});

test("a sold detail stays readable and foreign data fails closed", async ({ page }) => {
  expect((await page.goto("/vehicles/sold"))?.status()).toBe(200);
  await expect(page.getByText("Sold", { exact: true })).toBeVisible();
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  expect((await page.goto("/vehicles/wrong"))?.status()).toBe(503);
  expect(await page.content()).not.toContain("Foreign dealership");
});
