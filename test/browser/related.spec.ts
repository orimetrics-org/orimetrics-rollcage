import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { api } from "./intake";

test.use({ baseURL: "http://127.0.0.1:4174" });

test.beforeEach(async ({ page }) => {
  const photos = {
    trail: "hero-suv",
    ridge: "sample-crossover",
    vista: "showroom/suv-rear",
    peak: "showroom/crossover-rear",
    drift: "sample-sedan",
    metro: "sample-hatchback",
    range: "hero-suv",
  };
  for (const [slug, file] of Object.entries(photos)) {
    await page.route(api + "/vehicles/" + slug + "/photos/**", (route) =>
      route.fulfill({ path: "public/images/" + file + ".webp", contentType: "image/webp" }),
    );
  }
  for (const [slug, file] of [
    ["rear", "suv-rear"],
    ["cabin", "suv-cockpit"],
  ]) {
    await page.route(api + "/vehicles/trail/photos/" + slug + "?**", (route) =>
      route.fulfill({
        path: "public/images/showroom/" + file + ".webp",
        contentType: "image/webp",
      }),
    );
  }
});

test("related sections show distinct vehicles with scoped links and accessible controls", async ({
  page,
  isMobile,
}, testInfo) => {
  await page.goto("/vehicles/trail");
  const similar = page.getByRole("region", { name: "Similar vehicles" });
  const branch = page.getByRole("region", { name: "More from this dealership" });
  await expect(similar.getByRole("heading", { level: 3 })).toHaveText([
    "Crest Ridge Hybrid",
    "Northline Vista",
    "Daybreak Peak",
  ]);
  await expect(branch.getByRole("heading", { level: 3 })).toHaveText([
    "Crest Drift",
    "Daybreak Metro",
    "Northline Range",
  ]);
  await expect(branch.getByText("used · Sedan", { exact: true })).toBeVisible();
  await expect(branch.getByText("new · SUV", { exact: true })).toBeVisible();
  await expect(similar.getByRole("link", { name: "View all matches" })).toHaveAttribute(
    "href",
    "/vehicles?vehicleType=crossover",
  );
  await expect(branch.getByRole("link", { name: "View dealership inventory" })).toHaveAttribute(
    "href",
    "/vehicles?dealership=valley",
  );
  await branch.scrollIntoViewIfNeeded();
  await page
    .locator("main img")
    .evaluateAll((images) => Promise.all(images.map((img) => (img as HTMLImageElement).decode())));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: testInfo.outputPath("related.png"), fullPage: true });
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
  if (isMobile) {
    await similar.scrollIntoViewIfNeeded();
    const next = similar.getByRole("button", { name: "Next vehicle" });
    const previous = similar.getByRole("button", { name: "Previous vehicle" });
    await expect(previous).toBeDisabled();
    await next.press("Enter");
    await expect(similar.getByRole("article").nth(1)).toBeInViewport({ ratio: 0.95 });
    await next.click();
    await expect(next).toBeDisabled();
    await previous.click();
    await expect(next).toBeEnabled();
    await expect(branch.getByRole("button", { name: "Previous vehicle" })).toBeDisabled();
  } else {
    await expect(similar.getByRole("button")).toHaveCount(0);
  }
  for (const width of [320, 375, 640, 768, 960, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
});

test("a second vehicle preserves the original inventory filters on return", async ({ page }) => {
  const href = "/vehicles?dealership=valley&sort=price_desc";
  await page.goto(href);
  await page.getByRole("link", { name: "View vehicle: Northline Trail AWD" }).click();
  await page.getByRole("link", { name: "View vehicle: Crest Ridge Hybrid" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Crest Ridge Hybrid");
  await expect(page.getByRole("link", { name: "View vehicle: Crest Ridge Hybrid" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "View vehicle: Northline Trail AWD" })).toHaveCount(
    1,
  );
  await page.getByRole("link", { name: "Back to vehicles" }).click();
  await expect(page).toHaveURL(href);
});

test.describe("related inventory without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("both collections and their vehicles are ordinary links", async ({ page }) => {
    await page.goto("/vehicles/trail");
    await page.getByRole("link", { name: "View all matches" }).click();
    await expect(page.getByRole("article")).toHaveCount(4);
    await page.goBack();
    await page.getByRole("link", { name: "View dealership inventory" }).click();
    await expect(page.getByRole("article")).toHaveCount(5);
    await page.goBack();
    await page.getByRole("link", { name: "View vehicle: Northline Range" }).click();
    await expect(page).toHaveURL("/vehicles/range");
  });
});
