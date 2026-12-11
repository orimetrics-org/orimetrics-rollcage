import { expect, test } from "@playwright/test";

import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
  await page.goto("/dev/states");
});

test("initial loading, empty results, and failures remain distinct", async ({ page }) => {
  const scenario = page.getByRole("combobox", { name: "Read outcome" });
  const content = page.getByText("Previously loaded example content.");

  await expect(content).toBeVisible();
  await scenario.selectOption("loading");
  await expect(page.getByLabel("Loading example results…")).toHaveAttribute("aria-busy", "true");
  await expect(content).toHaveCount(0);
  await scenario.selectOption("empty");
  await expect(page.getByRole("heading", { name: "No results match your filters" })).toBeVisible();
  await expect(content).toHaveCount(0);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(content).toBeVisible();
  await scenario.selectOption("error");
  await expect(page.getByRole("alert")).toContainText("Please check your connection");
  await expect(content).toHaveCount(0);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Retry actions: 1")).toBeVisible();
  await expect(content).toBeVisible();
});

test("refreshing and refresh errors retain and label previous content", async ({ page }) => {
  const scenario = page.getByRole("combobox", { name: "Read outcome" });

  await scenario.selectOption("refreshing");
  await expect(page.getByText("Previously loaded example content.")).toBeVisible();
  await expect(page.getByText("Previously loaded example content.").locator("..")).toHaveAttribute(
    "aria-busy",
    "true",
  );
  await scenario.selectOption("refresh-error");
  await expect(page.getByText("Previously loaded example content.")).toBeVisible();
  await expect(page.getByText("Results could not be updated")).toBeVisible();
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Results could not be updated")).toHaveCount(0);
});

test("a rate-limit cooldown prevents retry", async ({ page }) => {
  await page.getByRole("combobox", { name: "Read outcome" }).selectOption("limited");
  await expect(page.getByRole("button", { name: "Try again" })).toBeDisabled();
  await expect(page.getByRole("alert")).toContainText("Please wait before trying again");
  await expect(page.getByText("Retry actions: 0")).toBeVisible();
});

test("unknown outcomes retain uncertainty until an acknowledgment arrives", async ({ page }) => {
  await page.getByRole("combobox", { name: "Submission outcome" }).selectOption("unknown");
  await expect(page.getByText("We couldn't confirm the result")).toBeVisible();
  await expect(page.getByText("Request received", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Retry same request" }).click();
  await expect(page.getByRole("button", { name: "Confirming…" })).toBeDisabled();
  await expect(page.getByText("Recovery actions: 1")).toBeVisible();
  await expect(page.getByText("We couldn't confirm the result")).toBeVisible();
  await expect(page.getByText("Request received", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Simulate acknowledgment" }).click();
  await expect(page.getByText("Request received", { exact: true })).toBeVisible();
  await expect(page.getByText("We couldn't confirm the result")).toHaveCount(0);
});

test("pending submissions stay disabled and rejected submissions do not appear accepted", async ({
  page,
}) => {
  const scenario = page.getByRole("combobox", { name: "Submission outcome" });

  await scenario.selectOption("pending");
  await expect(page.getByRole("button", { name: "Sending…" })).toBeDisabled();
  await scenario.selectOption("error");
  await expect(page.getByRole("alert")).toContainText("Check the highlighted fields");
  await expect(page.getByText("Request received", { exact: true })).toHaveCount(0);
});

test("state presentations remain accessible and fit the viewport", async ({ page }, testInfo) => {
  const read = page.getByRole("combobox", { name: "Read outcome" });
  const submission = page.getByRole("combobox", { name: "Submission outcome" });

  for (const outcome of [
    "loading",
    "empty",
    "error",
    "limited",
    "ready",
    "refreshing",
    "refresh-error",
  ]) {
    await read.selectOption(outcome);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();

    expect(result.violations, outcome).toEqual([]);
  }

  for (const outcome of ["idle", "pending", "accepted", "error", "unknown"]) {
    await submission.selectOption(outcome);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();

    expect(result.violations, outcome).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
    ).toBe(false);
  }

  await page.evaluate(() => {
    window.scrollTo(0, 0);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  });
  await page.screenshot({ path: testInfo.outputPath("states.png"), fullPage: true });
});

test("unexpected route errors show recovery without rendering internal diagnostics", async ({
  page,
}) => {
  const response = await page.goto("/dev/error");

  expect(response?.status()).toBe(500);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("We couldn't load this page");
  await expect(page.getByRole("main")).not.toContainText("Preview-only internal diagnostic");
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await page.getByRole("link", { name: "Return home", exact: true }).click();
  await expect(page).toHaveURL("/");
});
