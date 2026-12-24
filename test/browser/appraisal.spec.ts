import type { EnabledAppraisalForm } from "@orimetrics/sdk";
import type { Page, Route } from "@playwright/test";

import { expect, test } from "@playwright/test";
import { api, site, installSite, reply } from "./intake";

import AxeBuilder from "@axe-core/playwright";

const sell = site + "/sell";
const endpoint = (slug: string) => api + "/d/" + slug + "/appraisal-requests";
const form = (slug: string): EnabledAppraisalForm => ({
  enabled: true,
  company: { name: "Example Motors", slug: "example-motors" },
  dealership: { name: slug.charAt(0).toUpperCase() + slug.slice(1), slug },
  privacyNotice: { url: site + "/privacy/" + slug, version: "policy-" + slug },
  turnstile: { siteKey: "fixture-key", action: "fixture-appraisal" },
  limits: { nameMaxCharacters: 46, messageMaxCharacters: 100, maxPhones: 1, maxEmails: 1 },
  photos: { enabled: false, contentTypes: [] },
});
const receipt = { accepted: true, reference: "apr-12345678901234567890123456789012", photos: [] };
const choose = (page: Page, name = "North") => page.getByRole("button", { name: "Choose " + name });
const change = (page: Page) => page.getByRole("button", { name: "Change location" });
const send = (page: Page) => page.getByRole("button", { name: "Request appraisal" });
const verify = (page: Page) => page.getByRole("button", { name: "Verify", exact: true }).click();
const fill = async (page: Page) => {
  await page.getByLabel("Make (required)").fill("Example");
  await page.getByLabel("Model (required)").fill("Estate");
  await page.getByLabel("Model year (required)").fill("2021");
  await page.getByLabel("Vehicle city (required)").fill("Quito");
  await page.getByLabel("Vehicle condition (required)").fill("Minor scratches");
  await page.getByLabel("Name (required)").fill("Test Visitor");
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.com");
  await page.getByRole("checkbox").check();
  await verify(page);
};

test.beforeEach(async ({ page }) => {
  await installSite(page, "fixture-appraisal");
  for (const slug of ["north", "central", "south"]) {
    await page.route(endpoint(slug) + "/form", (route) => reply(route, form(slug)));
  }
});

test("the chosen second-page branch receives exactly one validated no-photo request", async ({
  page,
}, testInfo) => {
  let posts = 0;
  await page.route(endpoint("south"), async (route) => {
    posts++;
    const req = route.request();
    expect(req.headers()["idempotency-key"]).toMatch(/^[a-f0-9-]{36}$/u);
    expect(req.headers().authorization).toBeUndefined();
    expect(req.headers().cookie).toBeUndefined();
    expect(req.postDataJSON()).toEqual({
      customer: {
        displayName: "Test Visitor",
        contacts: [{ kind: "email", value: "visitor@example.com" }],
        preferredContactChannel: null,
      },
      message: null,
      privacyAcknowledged: true,
      privacyVersion: "policy-south",
      turnstileToken: "fixture-1",
      vehicle: {
        submittedBrand: "Example",
        submittedModel: "Estate",
        submittedCity: "Quito",
        modelYear: 2021,
        conditionDescription: "Minor scratches",
      },
    });
    await reply(route, receipt, 202);
  });
  const res = await page.goto(sell);
  expect(res?.headers()["cache-control"]).toBe("no-store");
  await expect(choose(page)).toBeVisible();
  await expect(page.getByRole("form")).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath("dealerships.png"), fullPage: true });
  await page.getByRole("link", { name: "More locations" }).click();
  await expect(page).toHaveURL(sell + "?offset=6");
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("form")).toHaveCount(0);
  await choose(page, "South").press("Enter");
  await expect(page.getByRole("heading", { name: "Your vehicle" })).toBeFocused();
  await expect(page.getByRole("link", { name: "privacy notice" })).toHaveAttribute(
    "href",
    site + "/privacy/south",
  );
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await expect(page.getByLabel("Name (required)")).toHaveAttribute("maxlength", "46");
  await expect(page.locator('input[type="file"]')).toHaveCount(0);
  await fill(page);
  await page.getByLabel("Model year (required)").fill("1800");
  await send(page).click();
  await expect(page.getByLabel("Model year (required)")).toBeFocused();
  expect(posts).toBe(0);
  await page.getByLabel("Model year (required)").fill("2021");
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(
    false,
  );
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("appraisal.png"), fullPage: true });
  await send(page).evaluate((button) => {
    (button as HTMLButtonElement).click();
    (button as HTMLButtonElement).click();
  });
  await expect(page.getByText(receipt.reference, { exact: false })).toContainText("South");
  await expect(change(page)).toHaveCount(0);
  expect(posts).toBe(1);
  expect(page.url()).toBe(sell + "?offset=6");
  const saved = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
  expect(saved).not.toMatch(/apr-|visitor@example|fixture-1/u);
});

test("a change discards obsolete eligibility, consent and challenge before another location opens", async ({
  page,
}) => {
  const pending = new Promise<Route>((resolve) => {
    void page.route(endpoint("north") + "/form", (route) => resolve(route), { times: 1 });
  });
  await page.goto(sell);
  await choose(page).click();
  const late = await pending;
  await expect(page.getByLabel("Opening appraisal form…")).toBeVisible();
  await change(page).click();
  await choose(page, "Central").click();
  await fill(page);
  await reply(late, form("north"));
  await expect(page.getByRole("checkbox", { name: /policy-central/ })).toBeChecked();
  await change(page).click();
  await expect(page.locator("body")).toHaveAttribute("data-removed", "fixture-1");
  await choose(page).click();
  await expect(page.getByRole("checkbox", { name: /policy-north/ })).not.toBeChecked();
  await expect(page.getByLabel("Name (required)")).toHaveValue("");
  await expect(page.getByRole("button", { name: "Verify", exact: true })).toHaveCount(0);
});

test("disabled, archived, restricted, mismatched and incomplete forms preserve direct contact", async ({
  page,
}) => {
  await page.goto(sell);
  for (const [data, status] of [
    [{ enabled: false }, 200],
    [{}, 404],
    [{}, 402],
    [form("central"), 200],
    [{ ...form("north"), company: { slug: "other", name: "Other" } }, 200],
    [{ ...form("north"), privacyNotice: { url: null, version: null } }, 200],
  ] as const) {
    await page.route(endpoint("north") + "/form", (route) => reply(route, data, status), {
      times: 1,
    });
    await choose(page).click();
    await expect(page.getByRole("heading", { name: /unavailable at this location/ })).toBeVisible();
    await expect(page.getByRole("form")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "north@example.com" })).toHaveAttribute(
      "href",
      "mailto:north@example.com",
    );
    await change(page).click();
  }
});

test("uncertain delivery pins the branch and original data through explicit recovery", async ({
  page,
}) => {
  const attempts: { key: string | undefined; body: Record<string, unknown> }[] = [];
  const pending = new Promise<Route>((resolve) => {
    void page.route(endpoint("north"), async (route) => {
      attempts.push({
        key: route.request().headers()["idempotency-key"],
        body: route.request().postDataJSON(),
      });
      if (attempts.length === 1) {
        resolve(route);
      } else {
        await reply(route, receipt, 202);
      }
    });
  });
  await page.goto(sell);
  await choose(page).click();
  await fill(page);
  await send(page).click();
  const request = await pending;
  await expect(page.getByText("Sending your request")).toBeVisible();
  await expect(change(page)).toHaveCount(0);
  await request.abort("connectionreset");
  await expect(page.getByText("We couldn't confirm the result")).toBeVisible();
  await expect(change(page)).toHaveCount(0);
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await verify(page);
  expect(attempts).toHaveLength(1);
  await page.getByRole("button", { name: "Retry same request" }).click();
  await expect(page.getByText(receipt.reference, { exact: false })).toBeVisible();
  expect(attempts).toHaveLength(2);
  expect(attempts[1]).toEqual({
    key: attempts[0]?.key,
    body: { ...attempts[0]?.body, turnstileToken: "fixture-2" },
  });
});

test("public contacts and pagination remain usable without scripts and on unapproved previews", async ({
  browser,
  page,
}) => {
  const preview = "http://127.0.0.1:4174/sell";
  await page.goto(preview);
  await expect(choose(page)).toHaveCount(0);
  await expect(page.getByRole("link", { name: "north@example.com" })).toBeVisible();
  const plain = await browser.newPage({ javaScriptEnabled: false });
  try {
    await plain.goto(preview);
    await expect(plain.getByRole("link", { name: "+593 999" })).toHaveAttribute(
      "href",
      "tel:+593999",
    );
    await plain.getByRole("link", { name: "More locations" }).click();
    await expect(plain.getByRole("link", { name: "south@example.com" })).toBeVisible();
    await expect(plain.getByRole("button", { name: "Choose South" })).toHaveCount(0);
    await plain.getByRole("link", { name: "Previous locations" }).click();
    await expect(plain).toHaveURL(preview);
  } finally {
    await plain.close();
  }
  await page.goto(sell + "?offset=12");
  await expect(page.getByText(/No locations are available/)).toBeVisible();
  await expect(page.getByRole("link", { name: "+593 999" })).toBeVisible();
  await expect(page.getByRole("form")).toHaveCount(0);
  expect((await page.goto(sell + "?offset=-1"))?.status()).toBe(404);
});

test("cooldown and changed notice preserve details but require renewed consent, and closed intake stops writes", async ({
  page,
}) => {
  await page.clock.install();
  let index = 0;
  const statuses = [429, 409, 404];
  await page.route(endpoint("north"), (route) => reply(route, {}, statuses[index++]));
  await page.goto(sell);
  await choose(page).click();
  await fill(page);
  await send(page).click();
  await expect(page.getByRole("alert")).toContainText("Too many attempts");
  await expect(send(page)).toBeDisabled();
  await page.clock.fastForward(2100);
  await verify(page);
  await send(page).click();
  await page.route(endpoint("north") + "/form", (route) =>
    reply(route, {
      ...form("north"),
      privacyNotice: { url: site + "/new", version: "new-version" },
    }),
  );
  await page.getByRole("button", { name: "Review updated form" }).click();
  await expect(page.getByLabel("Make (required)")).toHaveValue("Example");
  await expect(page.getByRole("checkbox", { name: /new-version/ })).not.toBeChecked();
  await page.getByRole("checkbox").check();
  await verify(page);
  await send(page).click();
  await expect(page.getByRole("alert")).toContainText("no longer available");
  await expect(send(page)).toHaveCount(0);
  await expect(change(page)).toBeVisible();
  expect(index).toBe(3);
});

test("a missing receipt stays uncertain even if the original branch subsequently closes", async ({
  page,
}) => {
  const north = endpoint("north");
  await page.route(north, (route) => reply(route, {}, 404));
  await page.route(north, (route) => reply(route, { ...receipt, reference: "" }, 202), {
    times: 1,
  });
  await page.goto(sell);
  await choose(page).click();
  await fill(page);
  await send(page).click();
  await expect(page.getByText("We couldn't confirm the result")).toBeVisible();
  await verify(page);
  await page.getByRole("button", { name: "Retry same request" }).click();
  await expect(page.getByText(/check with the dealership/)).toBeVisible();
  await expect(page.getByText("Request received")).toHaveCount(0);
  await expect(change(page)).toHaveCount(0);
  await expect(page.getByRole("link", { name: "north@example.com" })).toBeVisible();
});
