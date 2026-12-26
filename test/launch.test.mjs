import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { createRequestHandler } from "react-router";
import * as build from "../build/server/index.js";
import { inventory } from "./inventory.mjs";

const site = "https://dealer.example";
const handler = createRequestHandler(build, "production");
const read = async (path, origin = site, headers = {}) => {
  const response = await handler(new Request(origin + path, { headers }));
  assert.equal(response.headers.get("cache-control"), "no-store", path);
  return {
    status: response.status,
    robots: response.headers.get("x-robots-tag"),
    body: await response.text(),
  };
};
const expectPage = ({ body, robots }, canonical = null) => {
  const policy = canonical ? "index, follow" : "noindex, nofollow";
  assert.equal(robots, policy);
  const head = body.split("</head>")[0];
  assert.deepEqual(
    [...head.matchAll(/name="robots" content="([^"]+)"/g)].map((m) => m[1]),
    [policy],
  );
  assert.deepEqual(
    [...head.matchAll(/rel="canonical" href="([^"]+)"/g)].map((m) => m[1]),
    canonical ? [canonical] : [],
  );
};

let intercept;
beforeEach(() => {
  Object.assign(process.env, {
    NODE_ENV: "production",
    VERCEL_ENV: "production",
    SITE_URL: site,
    ORIMETRICS_ORGANIZATION_SLUG: "example-motors",
    ORIMETRICS_INDEXING_ENABLED: "true",
    ORIMETRICS_INQUIRIES_ENABLED: "true",
    ORIMETRICS_APPRAISALS_ENABLED: "true",
    ORIMETRICS_LOCAL_API: "",
    ORIMETRICS_HTTPS_PROXY: "",
  });
  intercept = () => undefined;
});

globalThis.fetch = async (input, init) => {
  const request = new Request(input, init);
  const url = new URL(request.url);
  assert.equal(url.origin, "https://eng.orimetrics.com");
  const response = inventory(url, Object.fromEntries(request.headers));
  if (!response.ok) {
    return response;
  }
  const body = await response.json();
  return intercept(body, url) ?? Response.json(body);
};

test("only the verified HTTPS origin can launch, even with inherited flags", async () => {
  for (const config of [
    { SITE_URL: "" },
    { SITE_URL: "https://user:private-value@dealer.example" },
    { SITE_URL: "https://elsewhere.example" },
    { ORIMETRICS_INDEXING_ENABLED: "TRUE" },
    { ORIMETRICS_INDEXING_ENABLED: "" },
    { VERCEL_ENV: "preview" },
    { NODE_ENV: "development" },
    { ORIMETRICS_ORGANIZATION_SLUG: "" },
    { ORIMETRICS_ORGANIZATION_SLUG: "a/b" },
  ]) {
    const original = { ...process.env };
    Object.assign(process.env, config);
    const page = await read("/");
    expectPage(page);
    assert.doesNotMatch(page.body, /private-value/);
    assert.match((await read("/robots.txt")).body, /Disallow: \//);
    assert.equal((await read("/sitemap.xml")).status, 404);
    Object.assign(process.env, original);
  }
  const spoof = { "x-forwarded-host": "dealer.example", "x-forwarded-proto": "https" };
  expectPage(await read("/", "http://dealer.example", spoof));
  expectPage(await read("/", site, { host: "preview.example" }));
  for (const path of ["/vehicles/inquiry", "/sell"]) {
    const preview = await read(path, "https://preview.example", spoof);
    expectPage(preview);
    assert.doesNotMatch(preview.body, /https:\/\/dealer\.example/);
  }
});

test("rollback and intake switches are independent", async () => {
  for (const path of ["/vehicles/inquiry", "/sell"]) {
    process.env.ORIMETRICS_INDEXING_ENABLED = "false";
    const intake = await read(path);
    expectPage(intake);
    assert.ok(intake.body.includes(site));
    process.env.ORIMETRICS_INQUIRIES_ENABLED = "false";
    process.env.ORIMETRICS_APPRAISALS_ENABLED = "false";
    const paused = await read(path);
    expectPage(paused);
    assert.ok(!paused.body.includes(site));
    process.env.ORIMETRICS_INDEXING_ENABLED = "true";
    expectPage(await read(path), site + path);
    process.env.ORIMETRICS_APPRAISALS_ENABLED = "true";
  }
});

test("a changed domain, fallback or wrong company cannot authorize search or intake", async () => {
  for (const change of [
    (profile) => {
      profile.website.origin = "https://other.example";
    },
    (profile) => {
      profile.website.source = "fallback";
    },
    (profile) => {
      profile.company.slug = "another-company";
    },
  ]) {
    intercept = (body) => {
      if (body.website) {
        change(body);
      }
    };
    for (const path of ["/vehicles/inquiry", "/sell"]) {
      const page = await read(path);
      expectPage(page);
      assert.ok(!page.body.includes(site));
    }
    assert.match((await read("/robots.txt")).body, /Disallow/);
    assert.equal((await read("/sitemap.xml")).status, 404);
  }
  intercept = () => undefined;
  expectPage(await read("/"), site + "/");
});

test("titles and canonical paths escape public text and omit unknown fields", async () => {
  const slug = "coupé&blue";
  const path = "/vehicles/" + encodeURIComponent(slug);
  intercept = (body) => {
    if (body.listings) {
      body.listings[0].slug = slug;
    }
    if (body.title) {
      body.slug = slug;
      body.title = 'Coupe & <script>"';
      body.description = "";
      body.internalId = "private-id";
    }
  };
  const detail = await read("/vehicles/inquiry");
  assert.equal(detail.status, 503);
  expectPage(detail);
  assert.ok((await read("/sitemap.xml")).body.includes(site + path + "</loc>"));
  const safe = await read(path);
  expectPage(safe, site + path);
  assert.match(safe.body, /<title>Coupe &amp; &lt;script&gt;&quot; \| Example Motors<\/title>/);
  assert.match(safe.body, /content="Vehicle details from Example Motors\."/);
  assert.doesNotMatch(safe.body, /private-id|Your dealership/);
});

test("sitemap walks every page, excludes sold, deduplicates and drops partial results", async () => {
  let failure = "";
  let profileReads = 0;
  intercept = (body, url) => {
    if (body.website) {
      if (++profileReads === 2 && failure === "revoked") {
        body.website.source = "fallback";
      }
      return;
    }
    const offset = Number(url.searchParams.get("offset"));
    const [item] = body.listings;
    body.limit = 2;
    body.total = 4;
    body.hasMore = !offset;
    body.listings = [item, { ...item, slug: "second", availability: "available" }];
    if (offset) {
      assert.equal(offset, 2);
      body.listings[1] = { ...item, slug: "sold", availability: "sold" };
      if (failure === "foreign") {
        item.company.slug = "another-company";
      }
      if (failure === "stale") {
        body.offset = 0;
      }
      if (failure === "offline") {
        return new Response(null, { status: 503 });
      }
    }
  };
  for (failure of ["offline", "foreign", "stale", "revoked"]) {
    profileReads = 0;
    const failed = await read("/sitemap.xml");
    assert.equal(failed.status, failure === "revoked" ? 404 : 503);
    assert.equal(failed.body, "");
  }
  failure = "";
  const response = await read("/sitemap.xml");
  assert.equal(response.status, 200);
  assert.deepEqual(
    [...response.body.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]),
    ["/", "/vehicles", "/sell", "/vehicles/sample-listing", "/vehicles/second"].map(
      (path) => site + path,
    ),
  );
});

test("appraisal retries keep the requested dealership page", async () => {
  intercept = () => new Response(null, { status: 503 });
  const failed = await read("/sell?offset=6");
  assert.equal(failed.status, 503);
  expectPage(failed);
  assert.match(failed.body, /href="\/sell\?offset=6"[^>]*>Try again</);
});

test("outages stay private and recover on the next request", async () => {
  intercept = (body) => (body.website ? new Response(null, { status: 503 }) : undefined);
  const detail = await read("/vehicles/inquiry");
  expectPage(detail);
  assert.equal(detail.status, 200);
  assert.ok(!detail.body.includes(site));
  assert.equal((await read("/robots.txt")).status, 503);
  assert.equal((await read("/sitemap.xml")).status, 503);
  intercept = (body) => (body.listings ? new Response(null, { status: 503 }) : undefined);
  const failed = await read("/");
  assert.equal(failed.status, 503);
  expectPage(failed);
  intercept = () => undefined;
  expectPage(await read("/"), site + "/");
});

test("one newest listing page drives featured cards and inventory-wide discovery", async () => {
  const reads = [];
  intercept = (body, url) => {
    if (body.listings) {
      reads.push(Object.fromEntries(url.searchParams));
      body.total = 15;
      body.hasMore = true;
      body.listings = ["third", "second", "first"].map((slug) => ({
        ...body.listings[0],
        slug,
      }));
      body.facets.brand = [
        { label: "A & B", value: "a & b", count: 9 },
        { label: "Hidden", value: "hidden", count: 0 },
        { label: " ", value: "blank", count: 6 },
        ...["alpha", "beta", "gamma"].map((value) => ({ label: value, value, count: 2 })),
      ];
      body.facets.vehicleType = [];
    }
  };
  const home = await read("/?q=other&brand=unknown&offset=12");
  assert.equal(home.status, 200);
  assert.deepEqual(reads, [{ sort: "newest", limit: "3" }]);
  const html = home.body.split("</main>")[0].replaceAll("<!-- -->", "");
  assert.deepEqual(
    [...html.matchAll(/href="\/vehicles\/([^"]+)"/gu)].map((match) => match[1]),
    ["third", "second", "first"],
  );
  assert.match(html, /View all 15 vehicles/);
  assert.ok(html.includes('href="/vehicles?brand=a+%26+b"'));
  assert.match(html, /9 vehicles/);
  assert.match(html, /<details[^>]*>.*href="\/vehicles\?brand=gamma"/s);
  assert.doesNotMatch(html, /brand=hidden|brand=blank|vehicleType=/);
  expectPage(await read("/vehicles?brand=alpha&vehicleType=suv"));
});

test("empty inventory never advertises categories or a featured listing", async () => {
  intercept = (body) => {
    if (body.listings) {
      body.listings = [];
      body.total = 0;
    }
  };
  const home = await read("/");
  assert.equal(home.status, 200);
  assert.match(home.body, /No vehicles to show right now/);
  assert.doesNotMatch(home.body, /<article|href="\/vehicles\?(brand|vehicleType)=/);
});

test("inventory forwards repeated selections, precise ranges, sorting and paging to the SDK", async () => {
  const reads = [];
  intercept = (body, url) => {
    if (body.listings) {
      reads.push([...url.searchParams].sort());
    }
  };
  const filters = new URLSearchParams({
    dealership: "central",
    city: "quito",
    brand: "r&d motors",
    model: "sprint",
    condition: "used",
    fuelType: "gasoline",
    transmission: "automatic",
    vehicleType: "coupé",
    availability: "reserved",
    priceMin: "0.00",
    priceMax: "12950.50",
    yearMin: "2020",
    yearMax: "2026",
    mileageMinKm: "0",
    mileageMaxKm: "1609.344",
    sort: "mileage_asc",
    limit: "24",
    offset: "24",
  });
  filters.append("brand", "northline");
  filters.append("model", "summit");
  const page = await read("/vehicles?q=R%26D+Sprint&utm_source=preview&" + filters);
  assert.equal(page.status, 200);
  expectPage(page);
  filters.set("search", "R&D Sprint");
  assert.deepEqual(reads, [[...filters].sort()]);
});

test("invalid inventory filters return 400 before reading listings", async () => {
  let reads = 0;
  intercept = (body) => {
    if (body.listings) {
      reads++;
    }
  };
  for (const query of [
    "sort=unknown",
    "sort=newest&sort=year_asc",
    "availability=sold",
    "condition=invalid",
    Array.from({ length: 21 }, (_, index) => "model=" + index).join("&"),
    "priceMin=100.001",
    "priceMin=20.01&priceMax=20.00",
    "yearMin=0",
    "yearMin=2026&yearMax=2025",
    "mileageMinKm=-1",
    "mileageMinKm=1&mileageMaxKm=0",
    "limit=101",
    "offset=100001",
  ]) {
    const page = await read("/vehicles?" + query);
    assert.equal(page.status, 400, query);
    expectPage(page);
  }
  assert.equal(reads, 0);
});

test("router data endpoints and duplicate query variants are never search results", async () => {
  for (const path of ["/_root.data", "/sell.data", "/vehicles.data", "/vehicles/inquiry.data"]) {
    const response = await read(path);
    assert.equal(response.status, 200);
    assert.equal(response.robots, "noindex, nofollow");
  }
  expectPage(await read("/vehicles?index"));
  expectPage(await read("/vehicles?_routes=root"));
});

test("empty and discontinued inventory cannot leave stale sitemap entries", async () => {
  const listing = site + "/vehicles/sample-listing";
  assert.ok((await read("/sitemap.xml")).body.includes(listing));
  intercept = (body) => {
    if (body.listings) {
      body.listings = [];
      body.total = 0;
    }
    if (body.title) {
      return new Response(null, { status: 404 });
    }
  };
  const sitemap = await read("/sitemap.xml");
  assert.equal(sitemap.status, 200);
  assert.ok(!sitemap.body.includes(listing));
  assert.equal((sitemap.body.match(/<loc>/gu) ?? []).length, 3);
  const detail = await read("/vehicles/sample-listing");
  assert.equal(detail.status, 404);
  expectPage(detail);
});
