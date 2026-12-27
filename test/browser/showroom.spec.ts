import { expect, test } from "@playwright/test";
import { SITE } from "@app/config/site";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
  await page.goto("/dev/showroom");
});

test("sample collection filters, searches and recovers from empty results", async ({ page }) => {
  await expect(page.getByText(/^Sample (vehicle|· New vehicle)$/)).toHaveCount(4);
  await expect(page.getByRole("article")).toHaveCount(4);
  await page.getByRole("button", { name: "SUV", exact: true }).click();
  await expect(page).toHaveURL(/category=SUV/);
  await expect(page.getByRole("article")).toHaveCount(2);
  await expect(page.getByRole("heading", { name: "Everyday SUV", exact: true })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("article")).toHaveCount(4);
  await page.getByRole("searchbox", { name: "Search vehicles" }).fill("city");
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "City hatchback", exact: true })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search vehicles" }).fill("no matching car");
  await expect(page.getByRole("heading", { name: "No vehicles match" })).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.getByRole("article")).toHaveCount(4);
  await expect(page.getByRole("searchbox", { name: "Search vehicles" })).toHaveValue("");
  await expect(page.getByRole("searchbox", { name: "Search vehicles" })).toBeFocused();
});

test("vehicle details identify illustrative data and allow returning to the collection", async ({
  page,
}, testInfo) => {
  await page.getByRole("article").filter({ hasText: "City hatchback" }).getByRole("link").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("City hatchback");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await expect(page.getByText("Sample vehicle · Not for sale", { exact: false })).toBeVisible();
  await expect(page.locator("dt").filter({ hasText: "Mileage" })).toHaveCount(1);
  const gallery = page.getByRole("region", { name: "Vehicle photos" });
  await expect(gallery.getByRole("link", { name: /^Show photo/ })).toHaveCount(5);
  await gallery.getByRole("link", { name: "Show photo 5" }).press("ArrowRight");
  await expect(gallery.getByRole("link", { name: "Show photo 1" })).toBeFocused();
  await expect(gallery.getByAltText("Illustrative blue hatchback")).toBeVisible();
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(result.violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("vehicle-detail.png"), fullPage: true });
  await page.getByRole("link", { name: "Back to vehicles", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(4);
});

test("the showroom previews single matches and keeps vehicle discovery local", async ({
  page,
}, testInfo) => {
  await page.goto("/dev/showroom?vehicle=sample-suv");
  const similar = page.getByRole("region", { name: "Similar vehicles" });
  const dealership = page.getByRole("region", { name: "More from this dealership" });
  await expect(similar.getByRole("article")).toHaveCount(1);
  await expect(similar.getByRole("button")).toHaveCount(0);
  await expect(dealership.getByRole("article")).toHaveCount(2);
  await similar.scrollIntoViewIfNeeded();
  await similar.locator("img").evaluate((photo: HTMLImageElement) => photo.decode());
  await similar.screenshot({ path: testInfo.outputPath("single-match.png") });
  await similar.getByRole("link", { name: "View vehicle: Compact crossover" }).click();
  await expect(page).toHaveURL("/dev/showroom?vehicle=sample-crossover");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await dealership.getByRole("link", { name: "View dealership inventory" }).click();
  await expect(page).toHaveURL("/dev/showroom#collection");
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
  const gallery = page.getByRole("region", { name: "Vehicle photos" });
  await expect(gallery.getByRole("button", { name: "Expand photo" })).toHaveCount(0);
  await gallery.getByRole("button", { name: "Next photo" }).click();
  await expect(gallery.getByAltText(/Rear three-quarter view/)).toBeVisible();
  await expect(gallery.getByRole("button", { name: "Expand photo" })).toBeVisible();
});

test("showroom stays accessible and shares the public brand", async ({ page }, testInfo) => {
  const readBrand = () =>
    page.locator("html").evaluate((root) => {
      const style = getComputedStyle(root);
      return ["--color-accent", "--color-inverse", "--color-highlight"].map((token) =>
        style.getPropertyValue(token).trim(),
      );
    });
  const brand = await readBrand();
  expect(brand).not.toContain("");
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
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(
    false,
  );
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  });
  await page.screenshot({
    path: testInfo.outputPath("showroom.png"),
    fullPage: true,
  });
  await page.locator("footer").getByRole("link", { name: "Home", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Our collection is on its way" })).toBeVisible();
  expect(await readBrand()).toEqual(brand);
  await expect(page.getByRole("article")).toHaveCount(0);
});

test("mobile navigation supports keyboard interaction", async ({ page }) => {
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
    await page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "Sell your car" })
      .click();
    await expect(page).toHaveURL(/\/dev\/showroom#sell-heading/);
    await expect(page.getByRole("heading", { name: SITE.home.sellTitle })).toBeFocused();
    await expect(page.getByRole("button", { name: "Open navigation" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  }
});

test("showroom navigation opens the public dealership directory with the keyboard", async ({
  page,
}) => {
  const menu = page.getByRole("button", { name: "Open navigation" });
  const mobile = await menu.isVisible();
  if (mobile) {
    await menu.press("Enter");
  }
  const link = page.locator("#site-navigation").getByRole("link", {
    name: "Dealerships",
    includeHidden: true,
  });
  await expect(link).toBeVisible();
  await expect(page.locator("footer").getByRole("link", { name: "Dealerships" })).toHaveAttribute(
    "href",
    "/dealerships",
  );
  await link.press("Enter");
  await expect(page).toHaveURL("/dealerships");
  await expect(page.getByRole("main")).toBeFocused();
  await expect(link).toHaveAttribute("aria-current", "page");
  if (mobile) {
    await expect(menu).toHaveAttribute("aria-expanded", "false");
  }
});

test("collection and unavailable pages reflow at narrow and intermediate widths", async ({
  page,
}, testInfo) => {
  const layouts = testInfo.project.name.endsWith("mobile")
    ? [{ width: 320, columns: 1 }]
    : [
        { width: 768, columns: 2 },
        { width: 1266, columns: 3 },
      ];
  for (const { width, columns } of layouts) {
    await page.setViewportSize({ width, height: 900 });
    const firstRow = await page.locator("#collection article").evaluateAll((cards) => {
      const tops = cards.map((card) => card.getBoundingClientRect().top);
      return tops.filter((top) => top === tops[0]).length;
    });
    expect(firstRow).toBe(columns);
    await page.evaluate(() => document.fonts.ready);
    for (const card of await page.locator("#collection article").all()) {
      const specs = card.getByRole("listitem");
      await expect(specs).toHaveCount(3);
      const rows = await specs.evaluateAll((items) =>
        items.map((item) => item.getBoundingClientRect().top),
      );
      expect(new Set(rows).size).toBe(1);
    }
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
  await page.locator("footer").getByRole("link", { name: "Home", exact: true }).click();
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
  await expect(
    page.getByRole("region", { name: SITE.home.featuredTitle }).getByRole("article"),
  ).toHaveCount(3);
  await expect(page.getByRole("heading", { name: "New vehicles", exact: true })).toBeVisible();
  await page.getByRole("searchbox", { name: "What are you looking for?" }).fill("city");
  await page.getByRole("button", { name: "Search vehicles", exact: true }).click();
  await expect(page).toHaveURL(/\/dev\/showroom\?q=city#collection/);
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "City hatchback", exact: true })).toBeVisible();
  await expect(page.getByRole("searchbox", { name: "Search vehicles" })).toHaveValue("city");
  await page.goBack();
  await expect(page.getByRole("article")).toHaveCount(4);
  await page.getByRole("link", { name: "Northline", exact: true }).click();
  await expect(page).toHaveURL(/brand=Northline/);
  await expect(page.getByRole("article")).toHaveCount(2);
  await page.getByRole("link", { name: "Clear brand", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(4);
  const types = page.getByRole("region", { name: SITE.home.typeTitle });
  const suv = types.getByRole("link", { name: "SUV", exact: true });
  await expect(suv).toHaveAccessibleDescription("2 vehicles");
  await suv.press("Enter");
  await expect(page).toHaveURL("/dev/showroom?category=SUV#collection");
  await expect(page.getByRole("article")).toHaveCount(2);
  await expect(types).toHaveCount(0);
});

test("detail return links preserve all filters after reload and restore the originating card", async ({
  page,
}) => {
  for (const returnLabel of ["Back to vehicles", "View all results"]) {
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
    await expect(page.getByRole("searchbox", { name: "Search vehicles" })).toHaveValue("Everyday");
    await expect(page.getByRole("button", { name: "SUV", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByText("Brand: Northline", { exact: false })).toBeVisible();
    await expect(card).toBeFocused();
    await expect(card).toBeInViewport();
    await expect(page.getByRole("link", { name: "View collection", exact: true })).toHaveCount(0);
    await page.getByRole("link", { name: "Clear brand", exact: true }).click();
    await expect(page).toHaveURL("/dev/showroom?q=Everyday&category=SUV#collection");
    await expect(page.getByRole("article")).toHaveCount(1);
    await expect(page.getByRole("searchbox", { name: "Search vehicles" })).toBeFocused();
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
  await page.getByRole("link", { name: "Back to vehicles", exact: true }).click();
  await expect(page).toHaveURL("/dev/showroom#collection");
  await expect(page.getByRole("article")).toHaveCount(4);
  await expect(
    page.getByRole("link", { name: "View vehicle: City hatchback", exact: true }),
  ).toBeFocused();
  // A shared detail URL can contain filters that exclude its vehicle. Fall back to the collection.
  await page.goto("/dev/showroom?q=no-match&vehicle=sample-suv");
  await page.getByRole("link", { name: "Back to vehicles", exact: true }).click();
  await expect(page.getByRole("heading", { name: "No vehicles match" })).toBeVisible();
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
  await expect(page.getByText("Brand: Northline", { exact: false })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search vehicles" }).fill("Compact");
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

test("showroom navigation preserves filters through the selling section", async ({ page }) => {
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
  await page.locator("footer").getByRole("link", { name: "Sell your car" }).click();
  await expect(page).toHaveURL(/brand=Northline#sell-heading/);
  await expect(page.locator("#sell-heading")).toBeFocused();
  await page
    .getByRole("region", { name: SITE.home.sellTitle })
    .getByRole("link", { name: "Sell your car" })
    .click();
  await expect(page).toHaveURL("/sell");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(SITE.sell.title);
});

test("showroom and details keep branding instructions out of the shopping experience", async ({
  page,
}) => {
  const instructions = page.getByText(
    /apply your brand|coding assistant|local showroom preview|copy branding request/i,
  );
  await expect(instructions).toHaveCount(0);
  await page.getByRole("link", { name: "View vehicle: Everyday SUV", exact: true }).click();
  await expect(instructions).toHaveCount(0);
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
  await page.getByRole("link", { name: "Back to vehicles", exact: true }).click();
  await expect(page.getByText("Category: SUV", { exact: false })).toBeVisible();
  await page.locator("#collection").screenshot({ path: testInfo.outputPath("active-filters.png") });
  await expect(page.getByRole("link", { name: "Clear category", exact: true })).toHaveAttribute(
    "href",
    "/dev/showroom?brand=Northline&q=Everyday#collection",
  );
  await page.getByRole("link", { name: "Clear category", exact: true }).click();
  await expect(page).toHaveURL("/dev/showroom?brand=Northline&q=Everyday#collection");
  await expect(page.getByRole("searchbox", { name: "Search vehicles" })).toBeFocused();
  await expect(page.getByRole("button", { name: "All vehicles", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.goBack();
  await expect(page.getByText("Category: SUV", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Sedan", exact: true }).click();
  await expect(page).toHaveURL(/category=Sedan&brand=Northline&q=Everyday/);
  await expect(page.getByRole("heading", { name: "No vehicles match" })).toBeVisible();
  await page.getByRole("button", { name: "SUV", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByText("Brand: Northline", { exact: false })).toBeVisible();
});
