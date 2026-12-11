import { expect, test } from "@playwright/test";

test("serves the English page in the initial HTML", async ({ request }) => {
  const response = await request.get("/");

  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("text/html");

  const html = await response.text();

  expect(html).toContain('<html lang="en">');
  expect(html).toContain("Our new website is coming soon.");
  expect(html).toContain('name="robots" content="noindex, nofollow"');
});

test("hydrates without errors or horizontal overflow", async ({ page }, testInfo) => {
  const errors: string[] = [];

  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your dealership");
  await expect(page).toHaveTitle("Your dealership");

  const overflows = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );

  expect(overflows).toBe(false);
  expect(errors).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("home.png"), fullPage: true });
});
