import type { Page, Route } from "@playwright/test";
import type { EnabledInquiryForm, OrganizationProfile } from "@orimetrics/sdk";

import { expect, test } from "@playwright/test";

import AxeBuilder from "@axe-core/playwright";

const site = "https://dealer.example";
const vehicle = site + "/vehicles/inquiry";
const api = "https://eng.orimetrics.com/public/o/example-motors";
const endpoint = api + "/vehicles/inquiry/interest-requests";
const widget = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const profile: OrganizationProfile = {
  company: { name: "Example Motors", slug: "example-motors" },
  website: { source: "registered", origin: site },
  contact: {
    publicPhone: null,
    publicEmail: null,
    address: null,
    facebookUrl: null,
    instagramUrl: null,
    tiktokUrl: null,
    youtubeUrl: null,
    whatsappNumber: null,
    whatsappMessage: null,
  },
  branding: { primaryColor: null, accentColor: null, logo: null },
  dealerships: { items: [], limit: 1, total: 0, offset: 0, hasMore: false },
};
const form: EnabledInquiryForm = {
  enabled: true,
  privacyNotice: { url: site + "/privacy", version: "v1" },
  turnstile: { siteKey: "fixture-key", action: "fixture-inquiry" },
  limits: { nameMaxCharacters: 55, messageMaxCharacters: 250, maxPhones: 1, maxEmails: 1 },
};

const reply = (route: Route, json: unknown, status = 200) =>
  route.fulfill({
    json,
    status,
    headers: {
      "Access-Control-Allow-Origin": site,
      "Access-Control-Expose-Headers": "Retry-After",
      ...(status === 429 ? { "Retry-After": "2" } : {}),
    },
  });

// A synthetic HTTPS dealership serves the real local build. No request reaches a provider.
test.beforeEach(async ({ page }) => {
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === "http://127.0.0.1:4174") {
      return route.continue();
    }
    if (url.origin === site) {
      const response = await page.request.get("http://127.0.0.1:4174" + url.pathname + url.search, {
        maxRedirects: 0,
      });
      return route.fulfill({ response });
    }
    if (url.href === api + "/profile?limit=1") {
      return reply(route, profile);
    }
    if (url.href === endpoint + "/form") {
      return reply(route, form);
    }
    if (url.href === widget) {
      return route.fulfill({
        contentType: "application/javascript",
        body: `
        let sequence = 0;
        window.turnstile = {
          render(root, options) {
            if(options.sitekey !== "fixture-key" || options.action !== "fixture-inquiry") throw Error();
            const id = 'fixture-' + ++sequence;
            for(const [label,callback] of [['Verify', 'callback'],['Expire','expired-callback'],['Fail','error-callback']]){
              const button = document.createElement('button');
              button.type='button';
              button.textContent=label;
              button.onclick=()=>options[callback](id);
              root.append(button);
            }
            return id;
          },
          remove(id){document.body.dataset.removed=id;}
        };
      `,
      });
    }
    return route.abort();
  });
});
const open = async (page: Page) => {
  await page.goto(vehicle);
  await page.getByRole("button", { name: "Ask about this vehicle" }).click();
};
const verify = async (page: Page) =>
  page.getByRole("button", { name: "Verify", exact: true }).click();
const fill = async (page: Page) => {
  await open(page);
  await page.getByLabel("Name (required)").fill("Example Visitor");
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.com");
  await page.getByRole("checkbox").check();
  await verify(page);
};
const send = (page: Page) => page.getByRole("button", { name: "Send inquiry" });

test("reserved listing uses an on-demand form, validates contacts and sends once", async ({
  page,
}, testInfo) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  let posts = 0;
  await page.route(endpoint, async (route) => {
    posts++;
    expect(route.request().headers().cookie).toBeUndefined();
    expect(route.request().headers().authorization).toBeUndefined();
    expect(route.request().postDataJSON()).toEqual({
      customer: {
        displayName: "Example Visitor",
        contacts: [{ kind: "phone", value: "0991234567", countryCode: "EC" }],
        preferredContactChannel: "whatsapp",
      },
      message: "Can I visit?",
      privacyAcknowledged: true,
      privacyVersion: "v1",
      turnstileToken: "fixture-1",
    });
    await reply(route, { accepted: true }, 202);
  });
  await page.goto(vehicle);
  const trigger = page.getByRole("button", { name: "Ask about this vehicle" });
  await expect(trigger).toBeVisible();
  expect(requests.some((url) => url.startsWith(api))).toBe(false);
  await trigger.press("Enter");
  await expect(page.getByRole("heading", { name: "Ask about this vehicle" })).toBeFocused();
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await expect(page.getByRole("link", { name: "privacy notice" })).toHaveAttribute(
    "href",
    site + "/privacy",
  );
  await expect(page.getByLabel("Message (optional)")).toHaveAttribute("maxlength", "250");
  await page.getByLabel("Name (required)").fill("Example Visitor");
  expect(requests).not.toContain(widget);
  await send(page).click();
  await expect(page.getByRole("checkbox")).toBeFocused();
  await page.getByRole("checkbox").check();
  await verify(page);
  await send(page).click();
  await expect(page.getByLabel("Email", { exact: true })).toBeFocused();
  await page.getByLabel("Phone", { exact: true }).fill("0991234567");
  await send(page).click();
  await expect(page.getByLabel(/Phone country/)).toBeFocused();
  await page.getByLabel(/Phone country/).fill("ec");
  await page.getByLabel("Preferred contact method").selectOption("whatsapp");
  await page.getByLabel("Message (optional)").fill("Can I visit?");
  expect(posts).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(
    false,
  );
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("inquiry.png"), fullPage: true });
  await send(page).evaluate((button) => {
    (button as HTMLButtonElement).click();
    (button as HTMLButtonElement).click();
  });
  await expect(page.getByText("Request received")).toBeVisible();
  await expect(page.getByText(/does not reserve/)).toBeVisible();
  await expect(page.getByRole("textbox")).toHaveCount(0);
  expect(posts).toBe(1);
  expect(page.url()).toBe(vehicle);
});

test("an SDK timeout freezes input and retries only the original request with fresh verification", async ({
  page,
}) => {
  await page.clock.install();
  const sent: { key: string | undefined; body: unknown }[] = [];
  await page.route(endpoint, async (route) => {
    sent.push({
      key: route.request().headers()["idempotency-key"],
      body: route.request().postDataJSON(),
    });
    if (sent.length > 1) {
      await reply(route, { accepted: true }, 202);
    }
  });
  await fill(page);
  await send(page).click();
  await expect(page.getByText("Sending your request")).toBeVisible();
  await expect.poll(() => sent.length).toBe(1);
  await page.clock.fastForward(16000);
  await expect(page.getByText("We couldn't confirm the result")).toBeVisible();
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await verify(page);
  expect(sent).toHaveLength(1);
  await page.getByRole("button", { name: "Retry same request" }).click();
  await expect(page.getByText("Request received")).toBeVisible();
  expect(sent).toHaveLength(2);
  expect(sent[0]?.key).toMatch(/^[a-f0-9-]{36}$/u);
  expect(sent[1]).toEqual({
    key: sent[0]?.key,
    body: { ...(sent[0]?.body as object), turnstileToken: "fixture-2" },
  });
});

test("wrong origins, sold or disabled listings and unregistered sites cannot start intake", async ({
  page,
}) => {
  let reads = 0;
  page.on("request", (r) => {
    if (r.url().startsWith(api)) {
      reads++;
    }
  });
  for (const url of [
    "http://127.0.0.1:4174/vehicles/inquiry",
    site + "/vehicles/sold",
    site + "/vehicles/sample-listing",
  ]) {
    await page.goto(url);
    await expect(page.getByText("One previous owner")).toBeVisible();
    await expect(page.getByRole("button", { name: "Ask about this vehicle" })).toHaveCount(0);
  }
  expect(reads).toBe(0);
  for (const data of [
    { ...profile, website: { source: "fallback", origin: site } },
    { ...profile, website: { source: "registered", origin: "https://other.example" } },
    { ...profile, company: { name: "Another company", slug: "another-company" } },
  ]) {
    await page.route(api + "/profile?limit=1", (route) => reply(route, data), { times: 1 });
    await open(page);
    await expect(
      page.getByRole("heading", { name: "Online inquiries are unavailable" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "+593 12345" })).toBeVisible();
  }
  expect(reads).toBe(3);
});

test("disabled, withdrawn and unsafe forms never collect visitor details", async ({ page }) => {
  for (const [body, status] of [
    [{ enabled: false }, 200],
    [{}, 404],
    [{ ...form, privacyNotice: { version: "1", url: "javascript:alert(1)" } }, 200],
  ] as const) {
    await page.route(endpoint + "/form", (route) => reply(route, body, status), { times: 1 });
    await open(page);
    await expect(
      page.getByRole("heading", { name: "Online inquiries are unavailable" }),
    ).toBeVisible();
    await expect(page.getByRole("form")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "+593 12345" })).toBeVisible();
  }
});

test("an outage is recoverable and a stale read cannot reopen intake after leaving", async ({
  page,
}) => {
  await page.route(
    endpoint + "/form",
    (route) => reply(route, { detail: "internal diagnostics" }, 503),
    { times: 1 },
  );
  await open(page);
  await expect(page.getByRole("alert")).toContainText("couldn't open");
  expect(await page.content()).not.toContain("internal diagnostics");
  const delayed = new Promise<Route>((resolve) => {
    void page.route(endpoint + "/form", (route) => resolve(route), { times: 1 });
  });
  await page.getByRole("button", { name: "Try again" }).click();
  const route = await delayed;
  await expect(page.getByLabel("Opening inquiry form…")).toBeVisible();
  await page.getByRole("link", { name: "Back to vehicles" }).click();
  await expect(page).toHaveURL(site + "/vehicles");
  await reply(route, form);
  await page.getByRole("link", { name: "View vehicle: Fixture Motors 2026" }).click();
  await expect(page).toHaveURL(site + "/vehicles/sample-listing");
  await expect(page.getByRole("form")).toHaveCount(0);
});

test("challenge failure, expiry and revoking consent invalidate verification", async ({ page }) => {
  await fill(page);
  await page.getByRole("button", { name: "Expire" }).click();
  await expect(send(page)).toBeDisabled();
  await expect(page.locator("body")).toHaveAttribute("data-removed", "fixture-1");
  await page.getByRole("button", { name: "Retry verification" }).click();
  await page.getByRole("button", { name: "Fail" }).click();
  await expect(send(page)).toBeDisabled();
  await page.getByRole("button", { name: "Retry verification" }).click();
  await verify(page);
  await expect(send(page)).toBeEnabled();
  await page.getByRole("checkbox").uncheck();
  await expect(page.locator("body")).toHaveAttribute("data-removed", "fixture-3");
  await page.getByRole("checkbox").check();
  await expect(send(page)).toBeDisabled();
  await expect(page.getByLabel("Email", { exact: true })).toHaveValue("visitor@example.com");
});

test("changed notice requires a fresh acknowledgement before another submission", async ({
  page,
}) => {
  await page.route(endpoint, (route) => reply(route, {}, 409));
  await fill(page);
  await send(page).click();
  await expect(page.getByRole("alert")).toContainText("form has changed");
  await page.route(endpoint + "/form", (route) =>
    reply(route, { ...form, privacyNotice: { url: site + "/new", version: "v2" } }),
  );
  await page.getByRole("button", { name: "Review updated form" }).click();
  await expect(page.getByRole("checkbox", { name: /version v2/ })).not.toBeChecked();
  await expect(page.getByLabel("Email", { exact: true })).toHaveValue("visitor@example.com");
  await expect(page.getByRole("link", { name: "privacy notice" })).toHaveAttribute(
    "href",
    site + "/new",
  );
  await expect(page.getByRole("button", { name: "Verify", exact: true })).toHaveCount(0);
});

test("a rate limit delays verification and a rejected challenge keeps editable fields", async ({
  page,
}) => {
  await page.clock.install();
  let calls = 0;
  await page.route(endpoint, (route) => reply(route, {}, ++calls === 1 ? 429 : 422));
  await fill(page);
  await send(page).click();
  await expect(page.getByText(/Please wait before trying again/)).toBeVisible();
  await expect(send(page)).toBeDisabled();
  await expect(page.getByRole("button", { name: "Verify", exact: true })).toHaveCount(0);
  await page.clock.fastForward(2100);
  await verify(page);
  await send(page).click();
  await expect(page.getByRole("alert")).toContainText("complete verification again");
  await expect(page.getByLabel("Email", { exact: true })).toHaveValue("visitor@example.com");
  await expect(send(page)).toBeDisabled();
});

test("a conflict during uncertain recovery never implies the original request was rejected", async ({
  page,
}) => {
  let calls = 0;
  await page.route(endpoint, (route) =>
    ++calls === 1 ? reply(route, {}, 202) : reply(route, {}, 409),
  );
  await fill(page);
  await send(page).click();
  await expect(page.getByText("We couldn't confirm the result")).toBeVisible();
  await verify(page);
  await page.getByRole("button", { name: "Retry same request" }).click();
  await expect(page.getByText(/check with the dealership/)).toBeVisible();
  await expect(send(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Retry same request" })).toHaveCount(0);
});

test("the published phone remains usable without JavaScript on an eligible listing", async ({
  browser,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await page.goto("http://127.0.0.1:4174/vehicles/inquiry");
    await expect(page.getByRole("link", { name: "+593 12345" })).toHaveAttribute(
      "href",
      "tel:+59312345",
    );
    await expect(page.getByRole("button", { name: "Ask about this vehicle" })).toHaveCount(0);
  } finally {
    await page.close();
  }
});

test("an unavailable verification script fails closed and retries without losing input", async ({
  page,
}) => {
  await page.route(widget, (route) => route.abort(), { times: 1 });
  await open(page);
  await page.getByLabel("Name (required)").fill("Example Visitor");
  await page.getByRole("checkbox").check();
  await expect(page.getByRole("alert")).toContainText("Verification expired");
  await expect(send(page)).toBeDisabled();
  await page.getByRole("button", { name: "Retry verification" }).click();
  await verify(page);
  await expect(page.getByLabel("Name (required)")).toHaveValue("Example Visitor");
  await expect(send(page)).toBeEnabled();
});
