import type { Page, Route } from "@playwright/test";
import type { EnabledInquiryForm, OrganizationProfile } from "@orimetrics/sdk";

import { api, site, widget, installSite, reply, vehiclePhoto } from "./intake";
import { expect, test } from "@playwright/test";

import AxeBuilder from "@axe-core/playwright";

const vehicle = site + "/vehicles/inquiry";
const isApiRead = (url: string) => url.startsWith(api) && url !== api + "/branding/logo";
const endpoint = api + "/vehicles/inquiry/interest-requests";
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

test.beforeEach(async ({ page }) => {
  await installSite(page, "fixture-inquiry");
  await page.route(api + "/profile?limit=1", (route) => reply(route, profile));
  await page.route(endpoint + "/form", (route) => reply(route, form));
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
const fillLabeledContacts = async (page: Page) => {
  await fill(page);
  await page.getByLabel("Phone", { exact: true }).fill("+593991234567");
  await page.getByText("Contact labels", { exact: true }).click();
  await page.getByLabel("Email label (optional)").fill("  Work  ");
  await page.getByLabel("Phone label (optional)").fill("  Mobile  ");
};
const submitAndRead = async (page: Page): Promise<unknown> => {
  let submitted: unknown;
  await page.route(endpoint, async (route) => {
    submitted = route.request().postDataJSON();
    await reply(route, { accepted: true }, 202);
  });
  await send(page).click();
  await expect(page.getByText("Request received")).toBeVisible();
  return submitted;
};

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
  expect(requests.some(isApiRead)).toBe(false);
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
  await page.getByLabel(/Phone country/).selectOption("EC");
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

test("a gallery inquiry keeps its vehicle and draft when revisiting the photos and dealer", async ({
  page,
}, testInfo) => {
  let reads = 0;
  await page.route(api + "/vehicles/gallery/photos/**", (route) =>
    route.fulfill(vehiclePhoto("hero-suv")),
  );
  await page.route(api + "/vehicles/gallery/interest-requests/form", (route) => {
    reads++;
    return reply(route, form);
  });
  await page.goto(site + "/vehicles/gallery");
  await page.getByRole("button", { name: "Ask about this vehicle" }).click();
  const panel = page.getByRole("region", { name: "Vehicle inquiry" });
  await expect(panel.getByText("Northline Grand Touring SUV AWD Limited Edition")).toBeVisible();
  await expect(panel.getByText("USD 12,950.50")).toBeVisible();
  await expect(panel.locator("img")).toHaveAttribute("src", /photos\/front/);
  const message = panel.getByLabel("Message (optional)");
  await panel.getByRole("button", { name: "Test drive" }).press("Enter");
  await expect(message).toHaveValue("When could I take it for a test drive?");
  await panel.getByRole("link", { name: /Central/ }).click();
  await expect(page).toHaveURL(/#dealership$/);
  await page.getByRole("button", { name: "Next photo" }).click();
  await page.getByRole("button", { name: "View inquiry" }).click();
  await expect(panel).toBeFocused();
  await expect(message).toHaveValue("When could I take it for a test drive?");
  expect(reads).toBe(1);
  await panel.screenshot({ path: testInfo.outputPath("inquiry-gallery.png") });
});

test("editable questions preserve custom text, respect the message limit and submit as text", async ({
  page,
}) => {
  const limits = { ...form.limits, messageMaxCharacters: 80 };
  await page.route(endpoint + "/form", (route) => reply(route, { ...form, limits }));
  await fill(page);
  const message = page.getByLabel("Message (optional)");
  const availability = page.getByRole("button", { name: "Availability" });
  const testDrive = page.getByRole("button", { name: "Test drive" });
  await message.fill("Hello!");
  await availability.click();
  await expect(availability).toHaveAttribute("aria-pressed", "true");
  await expect(message).toHaveValue("Hello!\nIs this vehicle still available?");
  await testDrive.click();
  await expect(page.getByRole("button", { name: "Financing" })).toBeDisabled();
  await availability.click();
  const question = "Hello!\nWhen could I take it for a test drive?";
  await expect(message).toHaveValue(question);
  await expect(page.getByText(question.length + " / 80")).toBeVisible();
  const custom = question + " I am free on weekdays.";
  await message.fill(custom);
  await expect(testDrive).toHaveAttribute("aria-pressed", "false");
  expect(await submitAndRead(page)).toMatchObject({ message: custom });
  await expect(page.getByRole("button", { name: "Copy reference" })).toHaveCount(0);
  await page.getByRole("link", { name: "Back to vehicle", exact: true }).click();
  await expect(page.getByRole("main")).toBeFocused();
  await page.getByRole("button", { name: "View inquiry" }).click();
  await expect(page.getByRole("heading", { name: "Request received" })).toBeVisible();
  await expect(send(page)).toHaveCount(0);
});

test("a slow form respects the visitor's focus and short message limits", async ({ page }) => {
  const delayed = new Promise<Route>((resolve) => {
    void page.route(endpoint + "/form", (route) => resolve(route), { times: 1 });
  });
  await open(page);
  const route = await delayed;
  const phone = page.getByRole("link", { name: "+593 12345" });
  await phone.focus();
  await reply(route, { ...form, limits: { ...form.limits, messageMaxCharacters: 15 } });
  await expect(page.getByLabel("Message (optional)")).toHaveAttribute("maxlength", "15");
  await expect(page.getByRole("group", { name: "Questions to include" })).toHaveCount(0);
  await expect(phone).toBeFocused();
});

test("invalid contacts stay local and keep a verified inquiry editable", async ({ page }) => {
  let writes = 0;
  await page.route(endpoint, async (route) => {
    writes++;
    await reply(route, { accepted: true }, 202);
  });
  await fill(page);
  const phone = page.getByLabel("Phone", { exact: true });
  const country = page.getByLabel(/Phone country/);
  const email = page.getByLabel("Email", { exact: true });
  await email.fill("visitor@example");
  await send(page).click();
  await expect(email).toBeFocused();
  await expect(email).toHaveAccessibleDescription(/complete email address/);
  await email.fill("visitor@example.test");
  await phone.fill("1");
  await country.selectOption("EC");
  await send(page).click();
  await expect(phone).toBeFocused();
  await expect(phone).toHaveAccessibleDescription(/Check the number/);
  await phone.fill("+593");
  await expect(country).toHaveCount(0);
  await send(page).click();
  await expect(phone).toHaveAccessibleDescription(/international calling code/);
  expect(writes).toBe(0);
  await expect(page.getByRole("checkbox")).toBeChecked();
  await expect(page.getByLabel("Name (required)")).toHaveValue("Example Visitor");
  await phone.fill("+593 99 123 4567 ext. 12");
  await send(page).click();
  await expect(page.getByText("Request received")).toBeVisible();
  expect(writes).toBe(1);
});

test("both contact labels are trimmed and international numbers need no country", async ({
  page,
}) => {
  await fillLabeledContacts(page);
  await expect(page.getByLabel(/Phone country/)).toHaveCount(0);
  await page.getByLabel("Preferred contact method").selectOption("email");
  expect(await submitAndRead(page)).toEqual({
    customer: {
      displayName: "Example Visitor",
      contacts: [
        { kind: "email", value: "visitor@example.com", label: "Work" },
        { kind: "phone", value: "+593991234567", label: "Mobile" },
      ],
      preferredContactChannel: "email",
    },
    message: null,
    privacyAcknowledged: true,
    privacyVersion: "v1",
    turnstileToken: "fixture-1",
  });
});

for (const kind of ["email", "phone"] as const) {
  test(`${kind}-only forms offer matching reply methods and omit disabled messages`, async ({
    page,
  }) => {
    const email = kind === "email";
    const limits = {
      ...form.limits,
      maxEmails: email ? 1 : 0,
      maxPhones: email ? 0 : 1,
      messageMaxCharacters: 0,
    };
    await page.route(endpoint + "/form", (route) => reply(route, { ...form, limits }));
    await open(page);
    await page.getByLabel("Name (required)").fill("Example Visitor");
    const value = email ? "visitor@example.com" : "+593991234567";
    await page.getByLabel(email ? "Email (required)" : "Phone (required)").fill(value);
    await expect(page.getByLabel(email ? /^Phone/ : /^Email/)).toHaveCount(0);
    await expect(page.getByLabel("Message (optional)")).toHaveCount(0);
    const preference = page.getByLabel("Preferred contact method");
    await expect(preference.locator("option")).toHaveText(
      email ? ["No preference", "Email"] : ["No preference", "Phone call", "WhatsApp"],
    );
    await preference.selectOption(kind);
    await page.getByRole("checkbox").check();
    await verify(page);
    expect(await submitAndRead(page)).toMatchObject({
      customer: { contacts: [{ kind, value }], preferredContactChannel: kind },
      message: null,
    });
  });
}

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
    if (isApiRead(r.url())) {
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

test("blank verification settings keep the form closed until a valid retry", async ({ page }) => {
  for (const field of ["siteKey", "action"]) {
    const turnstile = { ...form.turnstile, [field]: "   " };
    await page.route(endpoint + "/form", (route) => reply(route, { ...form, turnstile }), {
      times: 1,
    });
    await open(page);
    await expect(page.getByRole("alert")).toContainText("couldn't open");
    await expect(page.getByRole("textbox")).toHaveCount(0);
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByLabel("Name (required)")).toBeVisible();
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
  await page.getByLabel("Preferred contact method").selectOption("email");
  await send(page).click();
  await expect(page.getByRole("alert")).toContainText("form has changed");
  await page.route(endpoint + "/form", (route) =>
    reply(route, { ...form, privacyNotice: { url: site + "/new", version: "v2" } }),
  );
  await page.getByRole("button", { name: "Review updated form" }).click();
  await expect(page.getByRole("checkbox", { name: /version v2/ })).not.toBeChecked();
  await expect(page.getByLabel("Preferred contact method")).toHaveValue("email");
  await expect(page.getByLabel("Email", { exact: true })).toHaveValue("visitor@example.com");
  await expect(page.getByRole("link", { name: "privacy notice" })).toHaveAttribute(
    "href",
    site + "/new",
  );
  await expect(page.getByRole("button", { name: "Verify", exact: true })).toHaveCount(0);
});

test("updated limits drop removed contacts, labels, preference and message before resubmission", async ({
  page,
}) => {
  await page.route(endpoint, (route) => reply(route, {}, 409), { times: 1 });
  await fillLabeledContacts(page);
  await page.getByLabel("Preferred contact method").selectOption("whatsapp");
  await page.getByLabel("Message (optional)").fill("Can I visit?");
  await send(page).click();
  await expect(page.getByRole("alert")).toContainText("form has changed");
  const limits = { ...form.limits, maxPhones: 0, messageMaxCharacters: 0 };
  await page.route(endpoint + "/form", (route) => reply(route, { ...form, limits }));
  await page.getByRole("button", { name: "Review updated form" }).click();
  await expect(page.getByLabel("Email (required)")).toHaveValue("visitor@example.com");
  await expect(page.getByLabel(/^Phone/)).toHaveCount(0);
  await expect(page.getByLabel("Message (optional)")).toHaveCount(0);
  await expect(page.getByLabel("Preferred contact method")).toHaveValue("");
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await expect(page.getByRole("button", { name: "Verify", exact: true })).toHaveCount(0);
  await page.getByRole("checkbox").check();
  await verify(page);
  expect(await submitAndRead(page)).toEqual({
    customer: {
      displayName: "Example Visitor",
      contacts: [{ kind: "email", value: "visitor@example.com", label: "Work" }],
      preferredContactChannel: null,
    },
    message: null,
    privacyAcknowledged: true,
    privacyVersion: "v1",
    turnstileToken: "fixture-2",
  });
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
