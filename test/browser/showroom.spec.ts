import { expect, test } from "@playwright/test";
import { SITE } from "@app/config/site";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
  await page.goto("/dev/showroom");
});

test("sample collection filters, searches and recovers from empty results", async ({ page }) => {
  await expect(page.getByRole("complementary", { name: "Local showroom preview" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(4);
  await page.getByRole("button", { name: "SUV", exact: true }).click();
  await expect(page).toHaveURL(/category=SUV/);
  await expect(page.getByRole("article")).toHaveCount(2);
  await expect(page.getByRole("heading", { name: "Everyday SUV", exact: true })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("article")).toHaveCount(4);
  await page.getByRole("searchbox", { name: "Search sample vehicles" }).fill("city");
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "City hatchback", exact: true })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search sample vehicles" }).fill("no matching car");
  await expect(page.getByRole("heading", { name: "No sample vehicles match" })).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.getByRole("article")).toHaveCount(4);
  await expect(page.getByRole("searchbox", { name: "Search sample vehicles" })).toHaveValue("");
  await expect(page.getByRole("searchbox", { name: "Search sample vehicles" })).toBeFocused();
});

test("vehicle details identify illustrative data and allow returning to the collection", async ({
  page,
}, testInfo) => {
  await page.getByRole("article").filter({ hasText: "City hatchback" }).getByRole("link").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("City hatchback");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await expect(page.getByText("It is not available for purchase", { exact: false })).toBeVisible();
  await expect(page.locator("dt").filter({ hasText: "Mileage" })).toHaveCount(1);
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(result.violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("vehicle-detail.png"), fullPage: true });
  await page.getByRole("link", { name: "Back to showroom", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(4);
});

test("a missing vehicle image keeps its listing usable", async ({ page }) => {
  await page.route("**/images/sample-hatchback.webp", (route) => route.abort());
  await page.reload();
  const card = page.getByRole("article").filter({ hasText: "City hatchback" });
  await card.scrollIntoViewIfNeeded();
  await expect(card.getByText("Photo unavailable")).toBeVisible();
  await card.getByRole("link").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("City hatchback");
  await expect(page.getByText("Photo unavailable")).toBeVisible();
});

test("all brand palettes remain accessible and clean up on navigation", async ({
  page,
}, testInfo) => {
  for (const theme of ["neutral", "blue", "autaris"]) {
    await page.getByRole("combobox", { name: "Brand preview" }).selectOption(theme);
    await expect(page.locator("html")).toHaveAttribute("data-showroom-theme", theme);
    await page.locator("footer").scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        page
          .locator("img")
          .evaluateAll((images) =>
            images.every(
              (image) =>
                image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0,
            ),
          ),
      )
      .toBe(true);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
    ).toBe(false);
    await page.evaluate(() => {
      window.scrollTo(0, 0);
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    });
    await page.screenshot({
      path: testInfo.outputPath("showroom-" + theme + ".png"),
      fullPage: true,
    });
  }
  await page.getByRole("link", { name: "Exit preview to public site", exact: true }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-showroom-theme");
  await expect(page.getByRole("heading", { name: "Our collection is on its way" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(0);
});

test("FAQ and mobile navigation support keyboard interaction", async ({ page }) => {
  const question = page.locator("#questions summary").first();
  await expect(question).toHaveText(SITE.home.faq.items[0]?.question ?? "");
  await question.focus();
  await page.keyboard.press("Enter");
  await expect(question.locator("..")).toHaveAttribute("open", "");
  await page.keyboard.press("Enter");
  await expect(question.locator("..")).not.toHaveAttribute("open");
  const menu = page.getByRole("button", { name: "Open navigation" });
  if (await menu.isVisible()) {
    await menu.click();
    await expect(page.getByRole("button", { name: "Close navigation" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await menu.click();
    await page.getByRole("navigation").getByRole("link", { name: "Sell your car" }).click();
    await expect(page).toHaveURL(/\/dev\/showroom#sell-heading/);
    await expect(page.getByRole("heading", { name: SITE.home.sellTitle })).toBeFocused();
    await expect(page.getByRole("button", { name: "Open navigation" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  }
});

test("collection and unavailable pages reflow at narrow and intermediate widths", async ({
  page,
}, testInfo) => {
  const widths = testInfo.project.name.endsWith("mobile") ? [320] : [768, 1266];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.locator("footer").scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        page
          .locator("img")
          .evaluateAll((images) =>
            images.every(
              (image) =>
                image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0,
            ),
          ),
      )
      .toBe(true);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
    ).toBe(false);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: testInfo.outputPath("showroom-" + width + ".png"),
      fullPage: true,
    });
  }
  await page.getByRole("link", { name: "Exit preview to public site", exact: true }).click();
  await expect(page).toHaveURL("/");
  await page.getByRole("link", { name: "Our vehicles", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Vehicles will be available soon",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(
    false,
  );
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(result.violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("unavailable.png"), fullPage: true });
});

test("hero search and brand browsing stay local and survive browser history", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "New vehicles", exact: true })).toBeVisible();
  await page.getByRole("searchbox", { name: "What are you looking for?" }).fill("city");
  await page.getByRole("button", { name: "Search vehicles", exact: true }).click();
  await expect(page).toHaveURL(/\/dev\/showroom\?q=city#collection/);
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "City hatchback", exact: true })).toBeVisible();
  await expect(page.getByRole("searchbox", { name: "Search sample vehicles" })).toHaveValue("city");
  await page.goBack();
  await expect(page.getByRole("article")).toHaveCount(4);
  await page.getByRole("link", { name: "Northline", exact: true }).click();
  await expect(page).toHaveURL(/brand=Northline/);
  await expect(page.getByRole("article")).toHaveCount(2);
  await page.getByRole("link", { name: "Clear brand", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(4);
});

test("detail return links preserve all filters after reload and restore the originating card", async ({
  page,
}) => {
  for (const returnLabel of ["Back to showroom", "Explore sample vehicles"]) {
    await page.goto("/dev/showroom?q=Everyday&category=SUV&brand=Northline#collection");
    const card = page.getByRole("article").filter({ hasText: "Everyday SUV" }).getByRole("link");
    await card.click();
    await expect(page).toHaveURL(/q=Everyday&category=SUV&brand=Northline&vehicle=sample-suv/);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    await page.getByRole("link", { name: returnLabel, exact: true }).click();
    await expect(page).toHaveURL(
      "/dev/showroom?q=Everyday&category=SUV&brand=Northline#collection",
    );
    await expect(page.getByRole("article")).toHaveCount(1);
    await expect(page.getByRole("searchbox", { name: "Search sample vehicles" })).toHaveValue(
      "Everyday",
    );
    await expect(page.getByRole("button", { name: "SUV", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByText("Sample brand: Northline", { exact: false })).toBeVisible();
    await expect(card).toBeFocused();
    await expect(card).toBeInViewport();
    await expect(page.getByRole("link", { name: "View collection", exact: true })).toHaveCount(0);
    await page.getByRole("link", { name: "Clear brand", exact: true }).click();
    await expect(page).toHaveURL("/dev/showroom?q=Everyday&category=SUV#collection");
    await expect(page.getByRole("article")).toHaveCount(1);
    await expect(page.getByRole("searchbox", { name: "Search sample vehicles" })).toBeFocused();
  }
});

test("browser history restores collection focus and direct details have a safe return", async ({
  page,
}) => {
  await page.getByRole("button", { name: "SUV", exact: true }).click();
  const card = page.getByRole("article").filter({ hasText: "Compact crossover" }).getByRole("link");
  await card.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Compact crossover");
  await page.goBack();
  await expect(page.getByRole("article")).toHaveCount(2);
  await expect(card).toBeFocused();
  await expect(card).toBeInViewport();
  await page.goForward();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await page.goto("/dev/showroom?vehicle=sample-hatchback");
  await page.getByRole("link", { name: "Back to showroom", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(4);
  await expect(
    page.getByRole("article").filter({ hasText: "City hatchback" }).getByRole("link"),
  ).toBeFocused();
  // A shared detail URL can contain filters that exclude its vehicle. Fall back to the collection.
  await page.goto("/dev/showroom?q=no-match&vehicle=sample-suv");
  await page.getByRole("link", { name: "Back to showroom", exact: true }).click();
  await expect(page.getByRole("heading", { name: "No sample vehicles match" })).toBeVisible();
  await expect(page.locator("#collection-heading")).toBeFocused();
});

test("hero and collection searches refine the same category and brand", async ({ page }) => {
  await page.goto("/dev/showroom?category=SUV&brand=Northline#collection");
  const heroSearch = page.getByRole("searchbox", { name: "What are you looking for?" });
  await heroSearch.fill("Everyday");
  await page.getByRole("button", { name: "Search vehicles", exact: true }).click();
  await expect(page).toHaveURL(/category=SUV&brand=Northline&q=Everyday#collection/);
  await expect(page.locator("#collection-heading")).toBeFocused();
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "SUV", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByText("Sample brand: Northline", { exact: false })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search sample vehicles" }).fill("Compact");
  await expect(
    page.getByRole("link", { name: "View vehicle: Compact crossover", exact: true }),
  ).toHaveAccessibleDescription("$31,200");
  await expect(page).toHaveURL(/category=SUV&brand=Northline&q=Compact/);
  await page.reload();
  await expect(heroSearch).toHaveValue("Compact");
  await heroSearch.fill("");
  await page.getByRole("button", { name: "Search vehicles", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(2);
  await expect(page).toHaveURL(/category=SUV&brand=Northline&q=#collection/);
  await page.goBack();
  await expect(page.getByRole("article")).toHaveCount(1);
});

test("showroom navigation stays local and public exits are explicit", async ({ page }) => {
  await page.goto("/dev/showroom?q=Everyday&category=SUV&brand=Northline");
  const localCollection = "/dev/showroom?q=Everyday&category=SUV&brand=Northline#collection";
  for (const link of await page
    .getByRole("link", { name: "Explore vehicles", exact: true })
    .all()) {
    await expect(link).toHaveAttribute("href", localCollection);
  }
  await page.getByRole("link", { name: "Our vehicles", exact: true }).click();
  await expect(page).toHaveURL(localCollection);
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.getByRole("link", { name: "View vehicle: Everyday SUV", exact: true }).click();
  await page.getByRole("link", { name: "Common questions", exact: true }).click();
  await expect(page).toHaveURL(/brand=Northline#questions/);
  await expect(page.locator("#questions")).toBeFocused();
  await page.getByRole("link", { name: "View public selling page", exact: true }).click();
  await expect(page).toHaveURL("/sell");
  await expect(page.locator("html")).not.toHaveAttribute("data-showroom-theme");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("A new beginning for your car.");
});

test("brand preview explains temporary changes and offers keyboard-accessible guidance", async ({
  page,
}) => {
  await expect(page.getByRole("combobox", { name: "Brand preview" })).toHaveAccessibleDescription(
    "Preview only. Changes are not saved.",
  );
  await page.getByRole("link", { name: "View vehicle: Everyday SUV", exact: true }).click();
  await page.getByRole("link", { name: "How to apply your brand" }).click();
  await expect(page.locator("#customize")).toBeFocused();
  await expect(page).toHaveURL(/vehicle=sample-suv#customize/);
  await page.getByRole("link", { name: "How to apply your brand" }).click();
  await expect(page.locator("#customize")).toBeFocused();
  await expect(page).toHaveURL(/vehicle=sample-suv#customize/);
  const guide = page.locator("summary").filter({ hasText: "Apply your brand to the template" });
  await guide.focus();
  await page.keyboard.press("Enter");
  await expect(guide.locator("..")).toHaveAttribute("open", "");
  await expect(page.getByText("Ready-to-use request for your assistant:")).toBeVisible();
  const brands = page.getByRole("link", { name: SITE.name + " home", exact: true });
  await expect(brands).toHaveCount(2);
  for (const brand of await brands.all()) {
    const bounds = await brand.boundingBox();
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
  }
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(result.violations).toEqual([]);
});

test("active category stays beside results and clears without losing other filters", async ({
  page,
}, testInfo) => {
  await page.goto("/dev/showroom?category=SUV&brand=Northline&q=Everyday#collection");
  await expect(page.getByRole("link", { name: "View collection", exact: true })).toHaveCount(0);
  await page.getByRole("link", { name: "View vehicle: Everyday SUV", exact: true }).click();
  await page.getByRole("link", { name: "Back to showroom", exact: true }).click();
  await expect(page.getByText("Category: SUV", { exact: false })).toBeVisible();
  await page.locator("#collection").screenshot({ path: testInfo.outputPath("active-filters.png") });
  await expect(page.getByRole("link", { name: "Clear category", exact: true })).toHaveAttribute(
    "href",
    "/dev/showroom?brand=Northline&q=Everyday#collection",
  );
  await page.getByRole("link", { name: "Clear category", exact: true }).click();
  await expect(page).toHaveURL("/dev/showroom?brand=Northline&q=Everyday#collection");
  await expect(page.getByRole("searchbox", { name: "Search sample vehicles" })).toBeFocused();
  await expect(page.getByRole("button", { name: "All vehicles", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.goBack();
  await expect(page.getByText("Category: SUV", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Sedan", exact: true }).click();
  await expect(page).toHaveURL(/category=Sedan&brand=Northline&q=Everyday/);
  await expect(page.getByRole("heading", { name: "No sample vehicles match" })).toBeVisible();
  await page.getByRole("button", { name: "SUV", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByText("Sample brand: Northline", { exact: false })).toBeVisible();
});

test("branding request copies the visible instructions and confirms completion", async ({
  page,
  context,
}, testInfo) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("link", { name: "How to apply your brand" }).click();
  await page.locator("summary").filter({ hasText: "Apply your brand to the template" }).click();
  await page.getByRole("button", { name: "Copy branding request" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Copied." })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    await page.locator("blockquote").innerText(),
  );
  await page.locator("#customize").screenshot({ path: testInfo.outputPath("branding-guide.png") });
});

test("a blocked clipboard offers manual recovery without claiming success", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: () => Promise.reject(new DOMException("Blocked", "NotAllowedError")),
      },
    });
  });
  await page.reload();
  await page.getByRole("link", { name: "How to apply your brand" }).click();
  await page.locator("summary").filter({ hasText: "Apply your brand to the template" }).click();
  await page.getByRole("button", { name: "Copy branding request" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Copy was unavailable" })).toContainText(
    "copy it manually",
  );
  await expect(page.getByRole("button", { name: "Copy branding request" })).toBeEnabled();
  await expect(page.locator("blockquote")).toContainText("Read AGENTS.md");
});
