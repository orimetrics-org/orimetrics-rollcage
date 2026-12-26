import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "@playwright/test";
import { SITE } from "@app/config/site";

import AxeBuilder from "@axe-core/playwright";

test("serves the English page in the initial HTML", async ({ request }) => {
  const response = await request.get("/");

  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("text/html");

  const html = await response.text();

  expect(html).toContain('<html lang="en">');
  expect(html).toContain(renderToStaticMarkup(SITE.home.availability));
  expect(html).toContain("Our collection is on its way");
  expect(html).not.toContain("sample-hatchback");
  expect(html).not.toContain("$28,500");
  expect(html).not.toMatch(/href="\/vehicles\?(brand|vehicleType)=/);
  expect(html).toContain('name="robots" content="noindex, nofollow"');
});

test("hydrates without errors or horizontal overflow", async ({ page }, testInfo) => {
  const errors: string[] = [];

  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(SITE.home.title);
  await expect(page).toHaveTitle(SITE.name);

  const overflows = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );

  expect(overflows).toBe(false);
  expect(errors).toEqual([]);
  const accessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();

  expect(accessibility.violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("home.png"), fullPage: true });
});

test("the hero keeps the vehicle and search actions reachable", async ({ page }) => {
  await page.goto("/?q=Coupe");
  const hero = page.getByRole("region", { name: SITE.home.title.replace(/\s+/g, " ").trim() });
  const image = hero.locator("img");
  await expect(image).toHaveAttribute("src", SITE.home.heroImage);
  await expect(image).toHaveAttribute("alt", SITE.home.heroImageAlt);
  await expect
    .poll(() =>
      image.evaluate((element) => element instanceof HTMLImageElement && element.naturalWidth > 0),
    )
    .toBe(true);

  await expect(hero.getByRole("link", { name: "Explore vehicles" })).toHaveAttribute(
    "href",
    "/vehicles",
  );
  await expect(hero.getByRole("link", { name: "Sell your car" })).toHaveAttribute("href", "/sell");

  const search = hero.getByRole("searchbox");
  await expect(search).toHaveAttribute("maxlength", "200");
  const header = page.getByRole("banner");
  if (await header.getByRole("navigation").isVisible()) {
    const jump = header.getByRole("link", { name: "Search vehicles" });
    await jump.focus();
    await page.keyboard.press("Enter");
    await expect(search).toBeFocused();
    await expect(page).toHaveURL("/?q=Coupe#home-search");
  }
  if (await page.evaluate(() => window.matchMedia("(max-width: 47rem)").matches)) {
    // The photo sits between the text and the actions on phones.
    const heading = await hero.getByRole("heading", { level: 1 }).boundingBox();
    const photo = await image.boundingBox();
    const action = await hero.getByRole("link", { name: "Explore vehicles" }).boundingBox();
    if (!heading || !photo || !action) {
      throw new Error("Missing mobile hero content.");
    }
    expect(photo.y).toBeGreaterThanOrEqual(heading.y + heading.height);
    expect(photo.y + photo.height).toBeLessThanOrEqual(action.y);
    expect(photo.x).toBeCloseTo(0, 0);
  }
  await expect(search).toHaveValue("Coupe");
});

test("the appraisal section keeps the photo and the selling action together", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: SITE.home.sellTitle });
  const photo = section.locator("img");
  await section.scrollIntoViewIfNeeded();
  await expect(photo).toHaveAttribute("src", SITE.home.sellImage);
  await expect(photo).toHaveAttribute("alt", "");
  await expect
    .poll(() =>
      photo.evaluate((element) => element instanceof HTMLImageElement && element.naturalWidth > 0),
    )
    .toBe(true);
  await expect(section.getByText(SITE.home.sellDescription)).toBeVisible();
  const link = section.getByRole("link", { name: "Sell your car" });
  await expect(link).toHaveAttribute("href", "/sell");
  if (await page.evaluate(() => window.matchMedia("(max-width: 47rem)").matches)) {
    const image = await photo.boundingBox();
    const title = await section.getByRole("heading").boundingBox();
    if (!image || !title) {
      throw new Error("Missing appraisal photo or heading.");
    }
    expect(title.y).toBeGreaterThanOrEqual(image.y + image.height);
  }
  await link.press("Enter");
  await expect(page).toHaveURL("/sell");
});

test("the footer returns keyboard users to the header without losing their search", async ({
  page,
}) => {
  await page.goto("/?q=Coupe");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: SITE.name + " home" })).toHaveAttribute(
    "href",
    "/",
  );
  await expect(footer).toContainText(SITE.footer.description);
  await expect(footer).toContainText(SITE.footer.closingLine);
  for (const link of await footer.getByRole("link").all()) {
    expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  }
  await footer.getByRole("link", { name: "Back to top" }).press("Enter");
  await expect(page).toHaveURL("/?q=Coupe#site-header");
  const header = page.getByRole("banner");
  await expect(header).toBeFocused();
  await expect(header).toBeInViewport();
  await page.keyboard.press("Tab");
  await expect(header.getByRole("link", { name: SITE.name + " home" })).toBeFocused();
});

test.describe("footer navigation without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("links serve the public routes from any page", async ({ page }) => {
    await page.goto("/");
    const links = page.getByRole("navigation", { name: "Footer" });
    await links.getByRole("link", { name: "Our vehicles" }).click();
    await expect(page).toHaveURL("/vehicles");
    await links.getByRole("link", { name: "Sell your car" }).click();
    await expect(page).toHaveURL("/sell");
    await links.getByRole("link", { name: "Dealerships" }).click();
    await expect(page).toHaveURL("/dealerships");
    await links.getByRole("link", { name: "Home" }).click();
    await expect(page).toHaveURL("/");
  });
});

test("development previews are absent from the production router", async ({ request }) => {
  for (const path of ["/dev/components", "/dev/states", "/dev/error", "/dev/showroom"]) {
    const response = await request.get(path);

    expect(response.status()).toBe(404);
    expect(await response.text()).not.toContain("Local development only.");
    expect(await response.text()).not.toContain("Preview-only internal diagnostic");
    expect(await response.text()).not.toContain("Local showroom preview");
  }
});
