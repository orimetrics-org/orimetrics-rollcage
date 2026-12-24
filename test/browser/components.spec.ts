import { expect, test } from "@playwright/test";
import { SITE } from "@app/config/site";

import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
  await page.goto("/dev/components");
});

test("client-only preview controls wait for JavaScript before accepting changes", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:5174/dev/components");
  await expect(page.getByRole("button", { name: "Validate example" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Primary action" })).toBeDisabled();
  await expect(page.getByRole("textbox", { name: "Full name" })).toBeDisabled();
  await expect(page.getByRole("textbox", { name: "Message" })).toBeDisabled();
  await expect(page.getByRole("checkbox")).toBeDisabled();
  await context.close();
});

test("native controls retain values and expose validation accessibly", async ({ page }) => {
  await page.getByRole("button", { name: "Validate example" }).click();
  const name = page.getByRole("textbox", { name: "Full name" });

  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(name).toHaveAccessibleDescription(
    "Use sample text in this preview. Enter a name to continue.",
  );
  await name.fill("Sample visitor");
  await page.getByRole("combobox", { name: "Preferred contact" }).selectOption("phone");
  await page.getByRole("textbox", { name: "Message" }).fill("A sample message.");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Validate example" }).click();

  await expect(page.getByText("Example validated. Nothing was sent.")).toBeVisible();
  await expect(name).toHaveAttribute("aria-invalid", "false");
  await expect(page.getByRole("textbox", { name: "Message" })).toHaveValue("A sample message.");
  await expect(page.getByRole("checkbox")).toBeChecked();
});

test("buttons default to non-submit actions and block pending or disabled clicks", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Clear name" }).click();
  await expect(page.getByText("Enter a name to continue.")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Unavailable action" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Sending…" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Sending…" })).toHaveAttribute("aria-busy", "true");
  await page.getByRole("button", { name: "Primary action" }).click();
  await expect(page.getByText("Action count: 1")).toBeVisible();
  await page.getByRole("button", { name: "Reset count" }).click();
  await expect(page.getByText("Action count: 0")).toBeVisible();
});

test("both token themes remain accessible and preserve form behavior", async ({
  page,
}, testInfo) => {
  for (const theme of ["neutral", "blue"]) {
    await page.getByRole("combobox", { name: "Preview theme" }).selectOption(theme);
    await expect(page.locator("html")).toHaveAttribute("data-preview-theme", theme);
    await page.getByRole("textbox", { name: "Full name" }).fill("A visitor with a longer name");
    await page.getByRole("button", { name: "Validate example" }).click();
    await expect(page.getByText("Example validated. Nothing was sent.")).toBeVisible();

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
    await page.screenshot({ path: testInfo.outputPath(`components-${theme}.png`), fullPage: true });
  }
});

test("theme preview cleans up when leaving the development page", async ({ page }) => {
  await page.getByRole("combobox", { name: "Preview theme" }).selectOption("blue");
  await page.getByRole("link", { name: "Visit home" }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-preview-theme");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(SITE.home.title);
});
