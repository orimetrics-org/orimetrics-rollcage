import type { EnabledAppraisalForm } from "@orimetrics/sdk";
import type { Page } from "@playwright/test";
import { api, site } from "./intake";

export const sell = site + "/sell";
export const endpoint = (slug: string) => api + "/d/" + slug + "/appraisal-requests";
export const form = (slug: string): EnabledAppraisalForm => ({
  enabled: true,
  company: { name: "Example Motors", slug: "example-motors" },
  dealership: { name: slug.charAt(0).toUpperCase() + slug.slice(1), slug },
  privacyNotice: { url: site + "/privacy/" + slug, version: "policy-" + slug },
  turnstile: { siteKey: "fixture-key", action: "fixture-appraisal" },
  limits: { nameMaxCharacters: 46, messageMaxCharacters: 100, maxPhones: 1, maxEmails: 1 },
  photos: { enabled: false, contentTypes: [] },
});
export const receipt = {
  accepted: true,
  reference: "apr-12345678901234567890123456789012",
  photos: [],
};
export const choose = (page: Page, name = "North") =>
  page.getByRole("button", { name: "Choose " + name });
export const change = (page: Page) => page.getByRole("button", { name: "Change location" });
export const send = (page: Page) => page.getByRole("button", { name: "Request appraisal" });
export const verify = (page: Page) =>
  page.getByRole("button", { name: "Verify", exact: true }).click();
export const fill = async (page: Page) => {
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
