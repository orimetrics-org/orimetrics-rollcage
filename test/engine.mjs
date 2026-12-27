// Opt-in local integration check. No staff session, browser credentials or submissions.
import assert from "node:assert/strict";
import { createOrimetricsClient, serializeVehicleFilters } from "@orimetrics/sdk";
import { createRequestHandler } from "react-router";
import { isLocalApi, isSafeSegment } from "../src/app/config/environment.ts";

const baseUrl = process.env.ORIMETRICS_LOCAL_API;
const organizationSlug = process.env.ORIMETRICS_ORGANIZATION_SLUG?.trim();
assert.ok(
  baseUrl && isLocalApi(baseUrl),
  "Set ORIMETRICS_LOCAL_API to a loopback HTTP origin with a port.",
);
assert.ok(
  organizationSlug && isSafeSegment(organizationSlug),
  "Set ORIMETRICS_ORGANIZATION_SLUG to a public slug.",
);

// Guard both the SDK probe and the built site's own SDK calls. Never fall back to hosted Engine.
const local = new URL(baseUrl).origin;
const send = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const request = new Request(input, init);
  const url = new URL(request.url);
  assert.ok(
    url.origin === local &&
      url.pathname.startsWith("/public/o/" + encodeURIComponent(organizationSlug) + "/"),
    "Unexpected API destination",
  );
  assert.equal(request.method, "GET");
  assert.equal(request.credentials, "omit");
  assert.equal(request.cache, "no-store");
  assert.equal(request.redirect, "error");
  assert.ok(!request.headers.has("authorization") && !request.headers.has("cookie"));
  return send(request);
};

const api = createOrimetricsClient({ baseUrl, organizationSlug });
const handler = createRequestHandler(await import("../build/server/index.js"), "production");
const render = async (path, status = 200) => {
  const response = await handler(new Request("http://127.0.0.1" + path));
  assert.equal(response.status, status, "Unexpected Rollcage route response");
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow");
  const html = await response.text();
  if (status === 200) {
    assert.ok(html.includes("<main") && html.includes("<h1"), "The page did not render");
    assert.ok(!html.includes('rel="canonical"'), "Local previews must stay out of search");
  }
  return { html, location: response.headers.get("location") };
};

const profile = await api.organization.getProfile({ limit: 1 });
assert.equal(profile.company.slug, organizationSlug, "Use the canonical organization slug");
const page = await api.vehicles.list({ limit: 1, sort: "newest" });
await render("/");
await render("/vehicles");
await render("/dealerships");
await render("/sell");
console.log("Passed company, inventory, directory and appraisal locations in read-only preview.");

const vehicle = page.listings[0];
const branch = vehicle?.dealership ?? profile.dealerships.items[0];
if (branch) {
  const slug = branch.slug;
  const location = await api.dealerships.getProfile(slug);
  assert.equal(location.company.slug, organizationSlug);
  assert.equal(location.dealerships.items[0]?.slug, slug);
  await render("/dealerships/" + encodeURIComponent(slug));
  const filters = serializeVehicleFilters({ dealership: [slug], sort: "price_asc" });
  await render("/vehicles?" + filters);
  const form = await api.appraisals.getForm(slug);
  if (form.enabled) {
    assert.equal(form.company.slug, organizationSlug);
    assert.equal(form.dealership.slug, slug);
  }
  console.log("Passed branch profile, sorted stock and appraisal form metadata.");
} else {
  console.log("Skipped branch checks. No public dealerships.");
}

if (vehicle) {
  assert.equal(vehicle.company.slug, organizationSlug);
  const path = "/vehicles/" + encodeURIComponent(vehicle.slug);
  const { html } = await render(path);
  assert.ok(html.includes('href="/vehicles"'), "Missing link back to inventory");
  const target = path + "?source=qr";
  const qr = await render("/o/" + encodeURIComponent(organizationSlug) + target, 308);
  assert.equal(qr.location, target);
  if (vehicle.interestRequestsEnabled) {
    await api.inquiries.getForm(vehicle.slug);
    console.log("Passed inquiry form metadata.");
  } else {
    console.log("Skipped inquiry form. Inquiries are off for this vehicle.");
  }
  console.log("Passed vehicle detail and QR destination.");
} else {
  assert.equal(page.total, 0);
  console.log("Skipped vehicle checks. No published stock.");
}
