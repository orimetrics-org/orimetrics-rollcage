import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { api } from "./intake";

test.use({ baseURL: "http://127.0.0.1:4174" });

const [summit, city, touring, coast] = [
  "Northline Summit",
  "Daybreak City",
  "Crest Touring",
  "Northline Coast",
] as const;
const titles = (page: Page) => page.getByRole("article").getByRole("heading");
const apply = (page: Page) => page.getByRole("button", { name: "Apply filters" }).click();
const expand = (page: Page, group: string) =>
  page.locator("details > summary").filter({ hasText: group }).click();
const checkAccessibility = async (page: Page) => {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(result.violations).toEqual([]);
};

test.beforeEach(async ({ page }) => {
  const photos = {
    summit: "hero-suv",
    city: "sample-hatchback",
    touring: "sample-sedan",
    coast: "sample-crossover",
  };
  for (const [slug, file] of Object.entries(photos)) {
    await page.route(api + "/vehicles/" + slug + "/photos/**", (route) =>
      route.fulfill({ path: "public/images/" + file + ".webp", contentType: "image/webp" }),
    );
  }
});

test("multiple brands can be refined, removed individually and restored from history", async ({
  page,
  isMobile,
}, testInfo) => {
  await page.goto("/vehicles?q=catalog");
  await expect(titles(page)).toHaveText([summit, city, touring, coast]);
  const photos = page.locator("article img");
  await photos.last().scrollIntoViewIfNeeded();
  await photos.evaluateAll((images: HTMLImageElement[]) =>
    Promise.all(images.map((image) => image.decode())),
  );
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.screenshot({ path: testInfo.outputPath("catalog.png"), fullPage: true });
  await checkAccessibility(page);

  if (isMobile) {
    await page.getByRole("button", { name: /^Filters/ }).click();
    await expect(page.getByRole("checkbox", { name: "Northline" })).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath("mobile-filters.png"),
      animations: "disabled",
    });
    await checkAccessibility(page);
  }
  await page.getByRole("checkbox", { name: "Northline" }).check();
  await page.getByRole("checkbox", { name: "Crest" }).check();
  await apply(page);
  await expect(titles(page)).toHaveText([summit, touring, coast]);
  await page.getByRole("link", { name: "Clear brand Northline" }).click();
  await expect(titles(page)).toHaveText([touring]);
  await page.goBack();
  await expect(titles(page)).toHaveText([summit, touring, coast]);
  await page
    .getByRole("navigation", { name: "Vehicle condition" })
    .getByRole("link", { name: "Used" })
    .click();
  await expect(titles(page)).toHaveText([summit, touring]);
  await expect(page.getByRole("searchbox")).toHaveValue("catalog");
});

test("condition counts follow the other filters across pages, including zero matches", async ({
  page,
}) => {
  await page.goto("/vehicles?q=catalog&condition=used&limit=1&offset=1");
  const conditions = page.getByRole("navigation", { name: "Vehicle condition" });
  const used = conditions.getByRole("link", { name: "Used", exact: true });
  const fresh = conditions.getByRole("link", { name: "New", exact: true });
  await expect(titles(page)).toHaveCount(1);
  await expect(used).toHaveAccessibleDescription("3 vehicles");
  await expect(used.getByText("3")).toBeVisible();
  await expect(fresh).toHaveAccessibleDescription("1 vehicle");
  await fresh.click();
  await expect(titles(page)).toHaveText([coast]);
  await expect(used).toHaveAccessibleDescription("3 vehicles");
  await expect(fresh).toHaveAttribute("aria-current", "page");

  await page.goto("/vehicles?q=catalog&brand=crest&condition=new");
  await expect(fresh).toHaveAccessibleDescription("0 vehicles");
  await expect(fresh.getByText("0")).toBeVisible();
  await expect(used).toHaveAccessibleDescription("1 vehicle");
  await used.click();
  await expect(titles(page)).toHaveText([touring]);
});

test("a full length search from the homepage reaches inventory unchanged", async ({ page }) => {
  await page.goto("/");
  const query = "Northline ".repeat(19) + "Summit AWD";
  const search = page.getByRole("searchbox");
  await search.fill(query);
  await search.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vehicles");
  await expect(search).toHaveAttribute("maxlength", "200");
  await expect(search).toHaveValue(query);
});

test("every sorting option reorders the same collection", async ({ page }) => {
  await page.goto("/vehicles?q=catalog");
  const orders = {
    price_asc: [city, touring, summit, coast],
    price_desc: [coast, summit, touring, city],
    year_asc: [city, summit, touring, coast],
    year_desc: [coast, touring, summit, city],
    mileage_asc: [coast, touring, summit, city],
    mileage_desc: [city, summit, touring, coast],
    newest: [summit, city, touring, coast],
  };
  for (const [sort, expected] of Object.entries(orders)) {
    await page.getByLabel("Sort by").selectOption(sort);
    await expect(titles(page)).toHaveText(expected);
  }
});

test("ranges validate before applying and combine with vehicle and location filters", async ({
  page,
  isMobile,
}) => {
  await page.goto("/vehicles?q=catalog&condition=used");
  if (isMobile) {
    await page.getByRole("button", { name: /^Filters/ }).click();
  }
  await page.getByLabel("Minimum price").fill("20000");
  await page.getByLabel("Maximum price").fill("18900.50");
  await apply(page);
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByLabel("Minimum price").fill("18900.50");
  await expand(page, "Year");
  await page.getByLabel("Maximum year").fill("2023");
  await expand(page, "Mileage");
  await page.getByLabel("Minimum mileage").fill("32000");
  const facets = {
    "Vehicle type": "Hatchback",
    Model: "City",
    "Fuel type": "Gasoline",
    Transmission: "Manual",
    City: "Quito",
    Dealership: "Central",
    Availability: "Reserved",
  };
  for (const [group, name] of Object.entries(facets)) {
    await expand(page, group);
    await page.getByRole("checkbox", { name }).check();
  }
  await apply(page);
  await expect(titles(page)).toHaveText([city]);
  expect(Object.fromEntries(new URL(page.url()).searchParams)).toMatchObject({
    q: "catalog",
    condition: "used",
    priceMin: "18900.50",
    priceMax: "18900.50",
    yearMax: "2023",
    mileageMinKm: "32000",
    vehicleType: "hatchback",
    model: "city",
    fuelType: "gasoline",
    transmission: "manual",
    city: "quito",
    dealership: "central",
    availability: "reserved",
  });
});

test.describe("inventory without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("sorting resets the page and paging preserves the selection and sort", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/vehicles?q=catalog&limit=2");
    await page.getByRole("link", { name: "Next page" }).click();
    await expect(titles(page)).toHaveText([touring, coast]);
    await page.getByLabel("Sort by").selectOption("price_asc");
    await page.getByRole("button", { name: "Sort", exact: true }).click();
    await expect(titles(page)).toHaveText([city, touring]);
    if (isMobile) {
      await page.getByRole("link", { name: /^Filters/ }).click();
    }
    await page.getByRole("checkbox", { name: "Northline" }).check();
    await page.getByRole("checkbox", { name: "Crest" }).check();
    await apply(page);
    await expect(titles(page)).toHaveText([touring, summit]);
    await page.getByRole("link", { name: "Next page" }).click();
    await expect(titles(page)).toHaveText([coast]);
  });
});

test("the vehicle return link restores the filtered page, sort and page size", async ({ page }) => {
  const href = "/vehicles?q=catalog&brand=northline&sort=year_desc&limit=1&offset=1";
  await page.goto(href);
  await page.getByRole("link", { name: "View vehicle: " + summit }).click();
  await expect(page).toHaveURL("/vehicles/summit");
  await page.getByRole("link", { name: "Back to vehicles" }).click();
  await expect(page).toHaveURL(href);
  await expect(titles(page)).toHaveText([summit]);
  await page.getByLabel("Vehicles per page").selectOption("24");
  await expect(titles(page)).toHaveText([coast, summit]);
  await expect(page).toHaveURL("/vehicles?q=catalog&brand=northline&sort=year_desc&limit=24");
});

test("reset removes the panel selections while retaining the search and sort", async ({
  page,
  isMobile,
}) => {
  await page.goto("/vehicles?q=catalog&brand=daybreak&priceMax=20000&sort=price_asc");
  const open = page.getByRole("button", { name: /^Filters/ });
  const brand = page.getByRole("checkbox", { name: "Daybreak" });
  if (isMobile) {
    await open.click();
    await brand.uncheck();
    await page.keyboard.press("Escape");
    await expect(open).toBeFocused();
    await open.click();
  }
  await expect(brand).toBeChecked();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(brand).not.toBeChecked();
  await expect(page.getByLabel("Maximum price")).toHaveValue("");
  await apply(page);
  await expect(titles(page)).toHaveText([city, touring, summit, coast]);
  await expect(page.getByRole("heading", { name: "4 results" })).toBeFocused();
  await expect(page).toHaveURL("/vehicles?q=catalog&sort=price_asc");
});
