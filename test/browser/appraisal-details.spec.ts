import { expect, test } from "@playwright/test";
import { choose, endpoint, fill, form, receipt, sell, send, verify } from "./appraisal";
import { installSite, reply, site } from "./intake";

test.use({ trace: "off" });
const north = endpoint("north");

test.beforeEach(async ({ page }) => {
  await installSite(page, "fixture-appraisal");
  await page.route(north + "/form", (route) =>
    reply(route, {
      ...form("north"),
      photos: {
        enabled: true,
        contentTypes: ["image/jpeg", "image/png", "image/webp", "image/heic"],
        maxPhotos: 12,
        maxUploadBytes: 10000000,
        uploadSeconds: 900,
      },
    }),
  );
  await page.goto(sell);
  await choose(page).click();
  await expect(page.getByLabel("Vehicle photos (optional)")).toBeVisible();
});

test("mileage and its unit fit narrow phone and tablet layouts", async ({ page }) => {
  for (const width of [320, 801, 1024]) {
    await page.setViewportSize({ width, height: 840 });
    const edge = await page
      .getByLabel("Mileage unit")
      .evaluate((control) => control.getBoundingClientRect().right);
    expect(edge).toBeLessThanOrEqual(
      await page
        .getByLabel("Model year (required)")
        .evaluate((control) => control.getBoundingClientRect().right),
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
});

test("appraisals preserve a zero reading, asking price and labelled contacts", async ({
  page,
}, testInfo) => {
  let submission: unknown;
  await page.route(north, async (route) => {
    submission = route.request().postDataJSON();
    await reply(route, receipt, 202);
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: testInfo.outputPath("appraisal-form.png"), fullPage: true });
  await fill(page);
  await page.getByLabel("VIN (optional)").fill("  VIN123  ");
  await page.getByLabel("License plate (optional)").fill("  AAA-0001  ");
  await page.getByLabel("Mileage (optional)").fill("0");
  await page.getByLabel("Expected price (USD, optional)").fill("18650.50");
  const phone = page.getByLabel("Phone", { exact: true });
  await phone.fill("099");
  await page.getByLabel("Phone country").selectOption({ label: "Ecuador (+593)" });
  await send(page).click();
  await expect(phone).toBeFocused();
  await expect(phone).toHaveAccessibleDescription(/Check the number/);
  await expect(page.getByLabel("Expected price (USD, optional)")).toHaveValue("18650.50");
  expect(submission).toBeUndefined();
  await phone.fill("0991234567");
  await page.getByLabel("Preferred contact method").selectOption("whatsapp");
  await page.locator("summary").filter({ hasText: "Contact labels" }).click();
  await page.getByLabel("Phone label (optional)").fill(" Mobile ");
  await page.getByLabel("Email label (optional)").fill(" Work ");
  await page.getByLabel("Message (optional)").fill("Available on Saturday.");
  await send(page).click();
  await expect(page.getByText(receipt.reference, { exact: false })).toBeVisible();
  expect(submission).toMatchObject({
    customer: {
      contacts: [
        { kind: "email", value: "visitor@example.com", label: "Work" },
        { kind: "phone", value: "0991234567", countryCode: "EC", label: "Mobile" },
      ],
      preferredContactChannel: "whatsapp",
    },
    vehicle: {
      vin: "VIN123",
      licensePlate: "AAA-0001",
      odometerValue: 0,
      odometerUnit: "km",
      expectedPriceUsd: "18650.50",
    },
    message: "Available on Saturday.",
  });
  await expect(page.getByRole("navigation", { name: "Appraisal sections" })).toHaveCount(0);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: testInfo.outputPath("appraisal-receipt.png"), fullPage: true });
  await page.evaluate((reference) => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (value: string) => {
          if (value !== reference) {
            throw new Error("Unexpected clipboard contents");
          }
        },
      },
    });
  }, receipt.reference);
  await page.getByRole("button", { name: "Copy reference" }).click();
  await expect(page.getByRole("button", { name: "Reference copied" })).toBeVisible();
  expect(
    await page.evaluate(() => JSON.stringify([location.href, localStorage, sessionStorage])),
  ).not.toMatch(/VIN123|AAA-0001|18650|0991234567/u);
});

test("section shortcuts focus their fields and reflect the selected dealership's photo policy", async ({
  page,
}) => {
  const sections = page.getByRole("navigation", { name: "Appraisal sections" });
  await expect(page.getByLabel("Vehicle photos (optional)")).toHaveAccessibleDescription(
    /Up to 10 MB per photo/,
  );
  await page.getByLabel("Make (required)").fill("Example");
  for (const [link, heading] of [
    ["Photos", "Vehicle photos (optional)"],
    ["Consent", "Privacy and consent"],
    ["Contact", "Your contact details"],
    ["Vehicle", "Your vehicle"],
  ] as const) {
    await sections.getByRole("link", { name: link }).press("Enter");
    await expect(page.getByRole("heading", { name: heading })).toBeFocused();
  }
  await expect(page.getByLabel("Make (required)")).toHaveValue("Example");
  await page.getByRole("button", { name: "Change location" }).click();
  await page.route(endpoint("central") + "/form", (route) => reply(route, form("central")));
  await choose(page, "Central").click();
  await expect(sections).toBeVisible();
  await expect(sections.getByRole("link", { name: "Photos" })).toHaveCount(0);
  await expect(page.getByLabel("Make (required)")).toHaveValue("");
});

test("invalid mileage and prices stay local and valid details survive a privacy update", async ({
  page,
}) => {
  const requests: unknown[] = [];
  await page.route(north, async (route) => {
    requests.push(route.request().postDataJSON());
    if (requests.length === 1) {
      await reply(route, {}, 409);
    } else {
      await reply(route, receipt, 202);
    }
  });
  await fill(page);
  const mileage = page.getByLabel("Mileage (optional)");
  const unit = page.getByLabel("Mileage unit");
  const price = page.getByLabel("Expected price (USD, optional)");
  for (const value of ["-1", "1.5", "2147483648"]) {
    await mileage.fill(value);
    await send(page).click();
    await expect(mileage).toHaveAttribute("aria-invalid", "true");
  }
  await mileage.fill("32500");
  await unit.selectOption("mi");
  for (const value of ["0.00", "100.001", "1e2", "10000000000"]) {
    await price.fill(value);
    await send(page).click();
    await expect(price).toHaveAttribute("aria-invalid", "true");
  }
  expect(requests).toHaveLength(0);
  await price.fill("23500.00");
  await page.getByLabel("License plate (optional)").fill("  ");
  await send(page).click();
  await page.route(north + "/form", (route) =>
    reply(route, {
      ...form("north"),
      privacyNotice: { url: site + "/privacy/new", version: "policy-new" },
    }),
  );
  await page.getByRole("button", { name: "Review updated form" }).click();
  const consent = page.getByRole("checkbox", { name: /policy-new/ });
  await expect(consent).not.toBeChecked();
  await expect(mileage).toHaveValue("32500");
  await expect(unit).toHaveValue("mi");
  await expect(price).toHaveValue("23500.00");
  await consent.check();
  await verify(page);
  await send(page).click();
  await expect(page.getByText(receipt.reference, { exact: false })).toBeVisible();
  expect(requests).toHaveLength(2);
  expect(requests[1]).toMatchObject({
    privacyVersion: "policy-new",
    vehicle: { odometerValue: 32500, odometerUnit: "mi", expectedPriceUsd: "23500.00" },
  });
  expect(requests[1]).not.toHaveProperty("vehicle.licensePlate");
});
