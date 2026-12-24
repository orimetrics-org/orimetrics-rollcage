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

test("development previews are absent from the production router", async ({ request }) => {
  for (const path of ["/dev/components", "/dev/states", "/dev/error", "/dev/showroom"]) {
    const response = await request.get(path);

    expect(response.status()).toBe(404);
    expect(await response.text()).not.toContain("Local development only.");
    expect(await response.text()).not.toContain("Preview-only internal diagnostic");
    expect(await response.text()).not.toContain("Local showroom preview");
  }
});
