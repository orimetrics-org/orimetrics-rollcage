import { expect, test } from "@playwright/test";
import { installSite, site } from "./intake";

const server = "http://127.0.0.1:4174";
const headers = { host: new URL(site).host, "x-forwarded-proto": "https" };

test("the public Node response agrees with its HTML, robots and sitemap", async ({ request }) => {
  const get = (path: string) => request.get(server + path, { headers, maxRedirects: 0 });
  const paths = [
    "/",
    "/vehicles",
    "/sell",
    "/dealerships",
    ...["north", "central", "west", "east", "valley", "market", "south"].map(
      (slug) => "/dealerships/" + slug,
    ),
    "/vehicles/sample-listing",
  ];
  for (const path of paths) {
    const response = await get(path);
    expect(response.status(), path).toBe(200);
    expect(response.headers()["cache-control"]).toBe("no-store");
    expect(response.headers()["x-robots-tag"]).toBe("index, follow");
    const head = (await response.text()).split("</head>")[0];
    expect(head).toContain('name="robots" content="index, follow"');
    expect(head).toContain(`rel="canonical" href="${site + path}"`);
    expect(head).toContain("Example Motors");
    expect(head).not.toContain("Your dealership");
  }
  const robots = await get("/robots.txt");
  expect(robots.headers()["cache-control"]).toBe("no-store");
  expect(await robots.text()).toBe(`User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
  const sitemap = await get("/sitemap.xml");
  expect(sitemap.headers()["cache-control"]).toBe("no-store");
  expect(sitemap.headers()["content-type"]).toContain("application/xml");
  const entries = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/gu)];
  expect(entries.map((match) => match[1])).toEqual(paths.map((path) => site + path));
});

test("preview hosts, duplicate paths, filters, retired vehicles and QR links stay out of search", async ({
  request,
}) => {
  const spoof = await request.get(server + "/sell", {
    headers: {
      ...headers,
      host: "preview.example",
      "x-forwarded-host": "dealer.example",
      forwarded: "host=dealer.example;proto=https",
    },
  });
  expect(spoof.headers()["x-robots-tag"]).toBe("noindex, nofollow");
  expect(await spoof.text()).not.toContain(site);
  for (const [path, status] of [
    ["/vehicles?q=visitor-keyword", 200],
    ["/vehicles?offset=0", 200],
    ["/vehicles/", 200],
    ["/sell?offset=6", 200],
    ["/dealerships?offset=6", 200],
    ["/dealerships?offset=-1", 404],
    ["/dealerships/north?ref=qr", 200],
    ["/dealerships/missing", 404],
    ["/dealerships/wrong", 503],
    ["/dealerships/foreign", 503],
    ["/vehicles/sold", 200],
    ["/vehicles/missing", 404],
    ["/vehicles/wrong", 503],
    ["/vehicles?offset=-1", 400],
    ["/dev/showroom", 404],
    ["/images/hero-suv.webp", 404],
    ["/images/sample-sedan.webp", 404],
    ["/images/showroom/sedan-rear.webp", 404],
    ["/images/showroom/prompts.json", 404],
    ["/images/hero-coast.webp.json", 404],
    ["/o/another/vehicles/sample-listing", 404],
    ["/admin", 404],
    ["/o/example-motors/vehicles/sample-listing?ref=qr", 308],
  ] as const) {
    const response = await request.get(server + path, { headers, maxRedirects: 0 });
    expect(response.status(), path).toBe(status);
    expect(response.headers()["cache-control"], path).toBe("no-store");
    expect(response.headers()["x-robots-tag"], path).toBe("noindex, nofollow");
    if (status === 308) {
      expect(response.headers().location).toBe("/vehicles/sample-listing?ref=qr");
      continue;
    }
    const head = (await response.text()).split("</head>")[0];
    expect(head, path).toContain('name="robots" content="noindex, nofollow"');
    expect(head, path).not.toMatch(/rel="canonical"|visitor-keyword/);
  }
});

test("navigation replaces canonical metadata and never keeps a previous vehicle's title", async ({
  page,
}, testInfo) => {
  await installSite(page, "interest_request");
  await page.goto(site + "/");
  const canonical = page.locator('head link[rel="canonical"]');
  const preview = page.locator('head meta[property="og:image"]');
  const sharedUrl = page.locator('head meta[property="og:url"]');
  const policy = page.locator('head meta[name="robots"]');
  await expect(page).toHaveTitle("Example Motors");
  await expect(canonical).toHaveAttribute("href", site + "/");
  await expect(preview).toHaveAttribute("content", site + "/images/hero-coast.webp");
  await page.getByRole("link", { name: "View vehicle: Fixture Motors 2026" }).click();
  await expect(page).toHaveTitle("Fixture Motors 2026 | Example Motors");
  await expect(canonical).toHaveAttribute("href", site + "/vehicles/sample-listing");
  await expect(sharedUrl).toHaveAttribute("content", site + "/vehicles/sample-listing");
  await expect(preview).toHaveCount(0);
  await expect(policy).toHaveAttribute("content", "index, follow");
  await expect(page.locator('head meta[name="description"]')).toHaveAttribute(
    "content",
    "One previous owner",
  );
  await page.screenshot({ path: testInfo.outputPath("launch.png"), fullPage: true });
  await page.getByRole("link", { name: "Back to vehicles" }).click();
  await expect(canonical).toHaveAttribute("href", site + "/vehicles");
  await page.getByRole("searchbox").fill("multiple");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(policy).toHaveAttribute("content", "noindex, nofollow");
  await expect(canonical).toHaveCount(0);
  await expect(sharedUrl).toHaveCount(0);
  await expect(preview).toHaveCount(0);
  await expect(page).toHaveTitle("Vehicles | Example Motors");
  await page.getByRole("link", { name: "Clear filters" }).click();
  await expect(canonical).toHaveAttribute("href", site + "/vehicles");
});
