import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { createRequestHandler } from "react-router";
import { DEFAULT_NAME, SITE } from "../src/app/config/site.ts";
import * as build from "../build/server/index.js";
import { inventory } from "./inventory.mjs";

const site = "https://dealer.example";
const directory = [
  "/dealerships",
  ...["north", "central", "west", "east", "valley", "market", "south"].map(
    (slug) => "/dealerships/" + slug,
  ),
];
const handler = createRequestHandler(build, "production");
const read = async (path, origin = site, headers = {}) => {
  const response = await handler(new Request(origin + path, { headers }));
  assert.equal(response.headers.get("cache-control"), "no-store", path);
  return {
    status: response.status,
    retryAfter: response.headers.get("retry-after"),
    location: response.headers.get("location"),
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
  if (canonical) {
    assert.ok(head.includes(`property="og:url" content="${canonical}"`));
    assert.match(head, /property="og:site_name"/u);
  } else {
    assert.doesNotMatch(head, /property="og:/u);
  }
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
  for (const path of ["/vehicles/inquiry", "/sell", "/dealerships", "/dealerships/north"]) {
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
    for (const path of ["/vehicles/inquiry", "/sell", "/dealerships", "/dealerships/north"]) {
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

test("sitemap walks every page, excludes sold and rejects overlapping or partial results", async () => {
  let failure = "";
  let profileReads = 0;
  let template;
  intercept = (body, url) => {
    if (body.website) {
      if (++profileReads === 2 && failure === "revoked") {
        body.website.source = "fallback";
      }
      return;
    }
    const offset = Number(url.searchParams.get("offset"));
    if (!offset) {
      template = body.listings[0];
    }
    const item = structuredClone(template);
    body.limit = 2;
    body.total = 4;
    body.hasMore = !offset;
    body.listings = [item, { ...item, slug: "second", availability: "available" }];
    if (offset) {
      assert.equal(offset, 2);
      body.listings[1] = { ...item, slug: "sold", availability: "sold" };
      if (failure !== "duplicate") {
        item.slug = "third";
      }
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
  for (failure of ["offline", "foreign", "stale", "duplicate", "revoked"]) {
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
    [
      "/",
      "/vehicles",
      "/sell",
      ...directory,
      "/vehicles/sample-listing",
      "/vehicles/second",
      "/vehicles/third",
    ].map((path) => site + path),
  );
});

test("the sitemap reads every dealership page and discards inconsistent results", async () => {
  const reads = [];
  let failure = "";
  let template;
  intercept = (body, url) => {
    if (!body.dealerships) {
      return;
    }
    const page = body.dealerships;
    reads.push([Number(url.searchParams.get("limit")), Number(url.searchParams.get("offset"))]);
    if (page.limit === 1) {
      return;
    }
    template ??= page.items[0];
    page.total = 101;
    page.hasMore = page.offset === 0;
    page.items = Array.from({ length: page.hasMore ? 100 : 1 }, (_, i) => ({
      ...template,
      slug: "branch-" + (page.offset + i),
      name: "Branch " + (page.offset + i),
      path: "/public/o/example-motors/d/branch-" + (page.offset + i) + "/profile",
    }));
    if (page.offset === 0) {
      return;
    }
    if (failure === "duplicate") {
      page.items[0].slug = "branch-0";
    } else if (failure === "unsafe") {
      page.items[0].slug = "../private";
    } else if (failure === "stale") {
      page.total++;
    } else if (failure === "short") {
      page.items = [];
    }
  };
  const response = await read("/sitemap.xml");
  assert.equal(response.status, 200);
  assert.deepEqual(reads, [
    [100, 0],
    [100, 100],
    [1, 0],
  ]);
  assert.match(response.body, /\/dealerships\/branch-100<\/loc>/);
  for (failure of ["duplicate", "unsafe", "stale", "short"]) {
    const failed = await read("/sitemap.xml");
    assert.equal(failed.status, 503, failure);
    assert.equal(failed.body, "");
  }
});

const companyBrand = { primary: "#11253F", accent: "#749CD1", scope: "" };
const northBrand = { primary: "#17375D", accent: "#D79D54", scope: "/d/north" };
const expectBrand = ({ body }, brand = {}) => {
  const html = body.match(/<html\b[^>]*>/u)?.[0] ?? "";
  for (const key of ["primary", "accent"]) {
    const value = html.match(new RegExp("--brand-" + key + ':\\s*([^;"]+)', "u"))?.[1];
    assert.equal(value?.toUpperCase(), SITE.usePublicColors ? brand[key] : undefined, key);
  }
  const expected =
    brand.scope === undefined
      ? null
      : "https://eng.orimetrics.com/public/o/example-motors" + brand.scope + "/branding/logo";
  const header = body.match(/<header\b[\s\S]*?<\/header>/u)?.[0];
  const footer = body.match(/<footer\b[\s\S]*?<\/footer>/u)?.[0];
  const icon = body.split("</head>")[0].match(/rel="icon"[^>]*href="([^"]+)"/u)?.[1];
  assert.equal(icon, SITE.faviconSrc ?? SITE.logoSrc ?? expected ?? "/favicon.svg");
  for (const [area, local] of [
    [header, SITE.logoSrc],
    [footer, SITE.footerLogoSrc ?? SITE.logoSrc],
  ]) {
    assert.ok(area);
    const src = area.match(/<img\b[^>]*\bsrc="([^"]+)"/u)?.[1];
    assert.equal(src?.replaceAll("&amp;", "&") ?? null, local ?? expected);
  }
};

test("share cards only reference a published vehicle's own cover", async () => {
  const result = await read("/vehicles/gallery");
  expectPage(result, site + "/vehicles/gallery");
  const head = result.body.split("</head>")[0];
  const src =
    "https://eng.orimetrics.com/public/o/example-motors/vehicles/gallery/photos/front?variant=gallery";
  assert.ok(head.includes(`property="og:image" content="${src}"`));
  assert.match(head, /property="og:image:alt" content="Front view"/u);
  const empty = await read("/vehicles/sample-listing");
  assert.doesNotMatch(empty.body.split("</head>")[0], /property="og:image"/u);
  for (const path of ["/vehicles/sold", "/vehicles/gallery?source=qr", "/vehicles/missing"]) {
    expectPage(await read(path));
  }
});

test("public branding follows the page scope even without registration or launch switches", async () => {
  Object.assign(process.env, {
    SITE_URL: "",
    ORIMETRICS_INDEXING_ENABLED: "false",
    ORIMETRICS_INQUIRIES_ENABLED: "false",
    ORIMETRICS_APPRAISALS_ENABLED: "false",
  });
  for (const path of [
    "/",
    "/vehicles",
    "/sell",
    "/dealerships",
    "/vehicles/sold",
    "/vehicles?dealership=north&dealership=central",
  ]) {
    const page = await read(path);
    assert.equal(page.status, 200, path);
    expectPage(page);
    expectBrand(page, companyBrand);
  }
  for (const path of ["/dealerships/north", "/vehicles/summit", "/vehicles?dealership=north"]) {
    const page = await read(path);
    assert.equal(page.status, 200, path);
    expectPage(page);
    expectBrand(page, northBrand);
  }
  for (const [path, status] of [
    ["/missing", 404],
    ["/vehicles?offset=-1", 400],
  ]) {
    const page = await read(path);
    assert.equal(page.status, status, path);
    expectBrand(page, companyBrand);
  }
});

test("only a sole location can supply missing company branding on the homepage", async () => {
  for (const sole of [false, true]) {
    intercept = (body) => {
      if (body.dealerships) {
        body.branding = { primaryColor: null, accentColor: null, logo: null };
        if (sole) {
          body.dealerships.items = body.dealerships.items.slice(0, 1);
          body.dealerships.total = 1;
          body.dealerships.hasMore = false;
        }
      }
    };
    expectBrand(await read("/"), sole ? northBrand : {});
  }
});

test("site branding validates colors individually and ignores raw logo paths and private fields", async () => {
  intercept = (body) => {
    if (body.branding) {
      body.branding.primaryColor = "#11253F; background:url(https://unsafe.example)";
      body.branding.logo.path = "https://unsafe.example/logo";
      body.branding.privateKey = "unpublished-setting";
    }
  };
  const home = await read("/");
  expectBrand(home, { accent: companyBrand.accent, scope: "" });
  assert.doesNotMatch(home.body, /unsafe\.example|unpublished-setting/u);
});

test("a foreign or unavailable company profile leaves unbranded inventory usable", async () => {
  for (const offline of [false, true]) {
    intercept = (body) => {
      if (body.dealerships) {
        if (offline) {
          return new Response("upstream diagnostics", { status: 503 });
        }
        body.company.slug = "other";
      }
    };
    const page = await read("/vehicles");
    assert.equal(page.status, 200);
    expectPage(page);
    expectBrand(page);
    assert.match(page.body, /href="\/vehicles\/sample-listing"/u);
    assert.doesNotMatch(page.body, /upstream diagnostics/u);
  }
});

test("the directory and individual dealerships render from their own public profiles", async () => {
  const reads = [];
  intercept = (body, url) => {
    if (body.dealerships) {
      reads.push([url.pathname, Object.fromEntries(url.searchParams)]);
    }
  };
  const last = await read("/dealerships?offset=6");
  expectPage(last);
  assert.equal(last.status, 200);
  assert.match(last.body, /href="\/dealerships\/south"/);
  assert.doesNotMatch(last.body, /north@example\.com/);
  const profile = await read("/dealerships/north");
  expectPage(profile, site + "/dealerships/north");
  assert.equal(profile.status, 200);
  assert.match(profile.body, /href="\/vehicles\?dealership=north"/);
  assert.match(profile.body, /href="mailto:north@example\.com"/);
  assert.match(profile.body, /123 Example Avenue/);
  assert.deepEqual(reads, [
    ["/public/o/example-motors/profile", { limit: "6", offset: "6" }],
    ["/public/o/example-motors/d/north/profile", {}],
  ]);
});

test("profile inventory is scoped to the dealership and an outage leaves contacts available", async () => {
  const reads = [];
  intercept = (body, url) => {
    if (body.listings) {
      reads.push(Object.fromEntries(url.searchParams));
      return new Response("sensitive backend failure", { status: 503 });
    }
  };
  const profile = await read("/dealerships/central");
  assert.equal(profile.status, 200);
  expectPage(profile, site + "/dealerships/central");
  assert.deepEqual(reads, [{ dealership: "central", limit: "3", sort: "newest" }]);
  assert.match(profile.body, /href="mailto:central@example\.com"/);
  assert.doesNotMatch(profile.body, /sensitive backend failure/);
});

test("profiles use SDK logos and omit unsafe links, arbitrary styles and listing placeholders", async () => {
  intercept = (body) => {
    const branch = body.dealerships?.items[0];
    if (branch) {
      branch.branding.logo.path = "https://other.example/untrusted-logo";
      branch.branding.primaryColor = "url(https://other.example/untrusted-color)";
      Object.assign(branch.contact, {
        publicPhone: "Call 555 1200 extension 4",
        facebookUrl: "http://other.example/insecure",
        tiktokUrl: "https://user:private-field@other.example/",
        youtubeUrl: "javascript:unsafeLink()",
        instagramUrl: "not-a-social-link",
        whatsappMessage: "Tell me about {{vehicleTitle}}",
      });
      branch.internalId = "private-field";
    }
  };
  const profile = await read("/dealerships/north");
  assert.equal(profile.status, 200);
  assert.match(
    profile.body,
    /src="https:\/\/eng\.orimetrics\.com\/public\/o\/example-motors\/d\/north\/branding\/logo"/,
  );
  assert.match(profile.body, /Call 555 1200 extension 4/);
  assert.match(profile.body, /href="https:\/\/wa\.me\/593995550101"/);
  assert.doesNotMatch(
    profile.body,
    /other\.example|unsafeLink|private-field|not-a-social-link|vehicleTitle|href="tel:/,
  );
});

test("empty directories keep the company contact and never invent locations", async () => {
  intercept = (body) => {
    Object.assign(body.dealerships, { items: [], total: 0, hasMore: false });
  };
  const empty = await read("/dealerships");
  assert.equal(empty.status, 200);
  assert.match(empty.body, /href="mailto:hello@example\.com"/);
  assert.doesNotMatch(empty.body, /<article|View dealership|More locations/);
  const sell = await read("/sell");
  assert.equal(sell.status, 200);
  assert.match(sell.body, /No locations are available/);
  assert.match(sell.body, /href="tel:\+593999"/);
  assert.doesNotMatch(sell.body, /<article|<form|More locations/);
});

test("a mismatched vehicle cannot appear in a dealership's inventory preview", async () => {
  intercept = (body) => {
    if (body.listings) {
      body.listings[0].dealership.slug = "south";
    }
  };
  const page = await read("/dealerships/central");
  assert.equal(page.status, 200);
  assert.match(page.body, /href="mailto:central@example\.com"/);
  assert.doesNotMatch(page.body, /Fixture Motors 2026/);
  const inventory = await read("/vehicles?dealership=central");
  assert.equal(inventory.status, 503);
  assert.doesNotMatch(inventory.body, /Fixture Motors 2026/);
});

test("malformed or withdrawn stock never appears as a purchasable vehicle", async () => {
  for (const change of [
    (page) => page.total++,
    (page) => page.offset++,
    (page) => page.limit++,
    (page) => (page.sort = "year_desc"),
    (page) => (page.hasMore = true),
    (page) => (page.total = page.listings.push(page.listings[0])),
    (page) => (page.listings[0].company.slug = "other"),
    (page) => (page.listings[0].currency = "CAD"),
    (page) => (page.listings[0].askingPriceUsd = "NaN"),
    (page) => (page.listings[0].availability = "sold"),
  ]) {
    intercept = (body) => {
      if (body.listings) {
        change(body);
      }
    };
    for (const path of ["/", "/vehicles"]) {
      const result = await read(path);
      assert.equal(result.status, 503, String(change));
      expectPage(result);
      assert.doesNotMatch(result.body, /Fixture Motors 2026|12,950\.50/);
    }
  }
  const branch = await read("/dealerships/central");
  assert.equal(branch.status, 200);
  assert.match(branch.body, /href="mailto:central@example\.com"/);
  assert.doesNotMatch(branch.body, /Fixture Motors 2026/);
});

test("sold pages omit stale prices and sales contacts from the rendered document and loader data", async () => {
  const sold = await read("/vehicles/sold");
  assert.equal(sold.status, 200);
  expectPage(sold);
  assert.match(sold.body, /Sold/);
  assert.doesNotMatch(sold.body, /12,?950\.50|sales@example.com|593 12345|wa\.me\//);
});

test("public Engine specifications, prices and fallback photos read naturally", async () => {
  intercept = (body) => {
    const listing = body.listings?.[0] ?? (body.slug ? body : null);
    if (listing) {
      listing.dealership.name = "Central Quito";
      listing.askingPriceUsd = "1234567890.00";
      listing.specifications = {
        modelYear: 2025,
        odometerValue: 5432,
        odometerUnit: "mi",
        condition: "used",
        trimName: "Touring",
        engineDisplacementCc: 1984,
        seatCount: 5,
      };
      listing.photos = [
        { slug: "invalid/path", path: "/", isCover: true, altText: null },
        { slug: "rear", path: "/", isCover: false, altText: "Rear view" },
      ];
    }
  };
  for (const path of ["/", "/vehicles", "/vehicles/sample-listing"]) {
    const result = await read(path);
    assert.equal(result.status, 200);
    const html = result.body.split("</main>")[0].replaceAll("<!-- -->", "");
    assert.match(html, /USD 1,234,567,890\.00/);
    assert.match(html, /5,432/);
    assert.match(html, /Central Quito/);
    assert.doesNotMatch(html, /Quito · Quito|invalid\/path/);
    assert.match(html, /photos\/rear\?variant=/);
    if (path.endsWith("sample-listing")) {
      assert.match(html, />Used</);
      assert.match(html, />Trim</);
      assert.match(html, />Seats</);
      assert.match(html, />1984 cc</);
    }
  }
});

test("directions preserve a company address inherited by a branch in another city", async () => {
  intercept = (body) => {
    if (body.dealerships) {
      body.contact.address = "100 Example Boulevard, Cuenca";
      body.dealerships.items[0].contact.address = body.contact.address;
    }
  };
  for (const path of ["/dealerships", "/dealerships/north"]) {
    const page = await read(path);
    assert.equal(page.status, 200);
    const links = page.body.match(/destination=100%20Example%20Boulevard%2C%20Cuenca"/g);
    assert.equal(links?.length, path === "/dealerships" ? 2 : 1);
  }
});

const dealerSection = ({ body }) => body.split('id="dealership"')[1]?.split("</section>")[0] ?? "";
const whatsAppLink = (number, text) =>
  'href="https://wa.me/' + number + "?text=" + encodeURIComponent(text) + '"';

test("a vehicle keeps the published address intact, even when inherited from another city", async () => {
  assert.match(dealerSection(await read("/vehicles/summit")), /Quito/);
  for (const city of ["Cuenca", "Quito"]) {
    const address = "100 Example Boulevard, " + city;
    intercept = (body) => {
      if (body.dealership) {
        body.dealership.address = address;
      }
      if (body.dealerships) {
        body.dealerships.items[0].contact.address = address;
        if (city === "Cuenca") {
          body.contact.address = address;
        }
      }
    };
    const contact = dealerSection(await read("/vehicles/summit"));
    assert.ok(contact.includes(address));
    assert.ok(!contact.includes(address + ", Quito"));
  }
});

test("the selling branch can prefill WhatsApp with the published vehicle, price and clean URL", async () => {
  const slug = "coupé&blue";
  const path = "/vehicles/" + encodeURIComponent(slug);
  const title = "Coupé & Blue + Sport";
  intercept = (body, url) => {
    if (body.dealership) {
      Object.assign(body, { slug, title });
      Object.assign(body.dealership, { name: "North", slug: "north", publicPhone: null });
    }
    if (url.pathname.endsWith("/d/north/profile")) {
      body.dealerships.items[0].contact.whatsappMessage =
        "Hello! {{vehicleTitle}} at {{price}}? {{vehicleUrl}}";
    }
  };
  const page = await read(path + "?utm_source=example");
  assert.equal(page.status, 200);
  expectPage(page);
  const message = "Hello! " + title + " at USD 12950.50? " + site + path;
  assert.ok(dealerSection(page).includes(whatsAppLink("593995550101", message)));
  assert.match(page.body, /href="#dealership"/);
  assert.doesNotMatch(dealerSection(page), /href="(?:tel|mailto):/);
});

test("a greeting without a URL uses the public title literally even on a preview", async () => {
  process.env.SITE_URL = "";
  const title = "R&D $& {{price}}";
  intercept = (body) => {
    if (body.dealership) {
      body.title = title;
    }
    if (body.dealerships) {
      body.dealerships.items[0].contact.whatsappMessage = "{{vehicleTitle}} + {{price}}";
    }
  };
  const page = await read("/vehicles/summit");
  expectPage(page);
  assert.ok(dealerSection(page).includes(whatsAppLink("593995550101", title + " + USD 28500.00")));
});

test("unsupported WhatsApp templates and unregistered URLs keep a number-only link", async () => {
  for (const message of ["Ask about {{unknown}}", "Ask about {{price}", "View {{vehicleUrl}}"]) {
    intercept = (body) => {
      if (body.dealerships) {
        body.dealerships.items[0].contact.whatsappMessage = message;
        if (message.includes("vehicleUrl")) {
          body.website = { source: "fallback", origin: "https://fallback.example" };
        }
      }
    };
    const page = await read("/vehicles/summit");
    assert.match(page.body, /href="https:\/\/wa\.me\/593995550101"/);
    assert.doesNotMatch(page.body, /wa\.me\/[^"]+\?text=|fallback\.example/);
  }
});

test("a vehicle cannot pick up another branch's WhatsApp or lose its listing to a profile outage", async () => {
  for (const failure of [
    "offline",
    "missing",
    "company",
    "branch",
    "no-number",
    "bad-number",
    "sold",
  ]) {
    let branchReads = 0;
    intercept = (body, url) => {
      if (body.dealership && failure === "sold") {
        body.availability = "sold";
      }
      if (!url.pathname.endsWith("/d/north/profile")) {
        return;
      }
      branchReads++;
      const branch = body.dealerships.items[0];
      if (failure === "offline" || failure === "missing") {
        return new Response(null, { status: failure === "offline" ? 503 : 404 });
      }
      if (failure === "company") {
        body.company.slug = "other";
      }
      if (failure === "branch") {
        branch.slug = "south";
      }
      if (failure === "no-number") {
        branch.contact.whatsappNumber = null;
      }
      if (failure === "bad-number") {
        branch.contact.whatsappNumber = "555-0101";
      }
    };
    const page = await read("/vehicles/summit");
    assert.equal(page.status, 200, failure);
    expectBrand(
      page,
      failure === "no-number" || failure === "bad-number" ? northBrand : companyBrand,
    );
    assert.match(page.body, /Northline Summit/);
    assert.doesNotMatch(page.body, /wa\.me\//, failure);
    if (failure === "sold") {
      assert.equal(branchReads, 0);
    }
    if (failure !== "sold") {
      assert.match(page.body, /href="tel:\+59312345"/);
    }
  }
});

test("related vehicles prioritize the same model and nearby prices, then unique branch stock", async () => {
  const reads = [];
  let source;
  intercept = (body, url) => {
    if (body.dealership) {
      body.specifications.vehicleType = " Coupé ";
      source = body;
    }
    if (!body.listings) {
      return;
    }
    reads.push(Object.fromEntries(url.searchParams));
    const candidate = (slug, price = "28500.00") => ({
      ...source,
      slug,
      title: slug,
      askingPriceUsd: price,
      specifications: { vehicleType: "COUPE", brand: "Crest", model: "Touring" },
    });
    const overlap = candidate("near", "28500.01");
    if (url.searchParams.has("vehicleType")) {
      body.listings = [
        source,
        { ...candidate("sold"), availability: "sold" },
        { ...candidate("foreign"), company: { ...source.company, slug: "other" } },
        { ...candidate("sedan"), specifications: { vehicleType: "Sedan" } },
        candidate("invalid/slug"),
        candidate("distant", "24000.00"),
        overlap,
        overlap,
        { ...candidate("reserved", "28499.98"), availability: "reserved" },
        { ...candidate("older", "28499.98"), publishedAt: "2025-04-01T00:00:00Z" },
        { ...source, slug: "same-model", askingPriceUsd: "35000.00" },
      ];
    } else {
      body.listings = [
        source,
        overlap,
        { ...candidate("wrong-branch"), dealership: { ...source.dealership, slug: "west" } },
        ...["first", "second", "third", "fourth"].map((slug) => candidate(slug)),
      ];
    }
    body.total = body.listings.length;
  };
  const page = await read("/vehicles/summit");
  expectPage(page, site + "/vehicles/summit");
  assert.deepEqual(
    reads.sort((a, b) => Number(a.limit) - Number(b.limit)),
    [
      { dealership: "north", limit: "7", sort: "newest" },
      { vehicleType: "coupe", limit: "12", sort: "newest" },
    ],
  );
  const html = page.body.split("</main>")[0];
  assert.match(html, /href="\/vehicles\?vehicleType=coupe"/);
  assert.match(html, /href="\/vehicles\?dealership=north"/);
  assert.deepEqual(
    [...html.matchAll(/href="\/vehicles\/([^"]+)"/gu)].map((match) => match[1]),
    ["same-model", "near", "reserved", "first", "second", "third"],
  );
});

test("missing specifications never trigger an unfiltered query and sold pages skip the branch", async () => {
  const reads = [];
  intercept = (body, url) => {
    if (body.availability === "sold") {
      body.specifications.brand = "R&D Motors";
    }
    if (body.listings) {
      reads.push(Object.fromEntries(url.searchParams));
      if (url.searchParams.has("brand")) {
        body.listings[0].specifications.brand = "R&D Motors";
      }
    }
  };
  const sparse = await read("/vehicles/sample-listing");
  assert.doesNotMatch(sparse.body, /Similar vehicles|More from this dealership/);
  const sold = await read("/vehicles/sold");
  assert.doesNotMatch(sold.body, /More from this dealership/);
  assert.match(sold.body, /href="\/vehicles\?brand=r%26d\+motors"/);
  assert.deepEqual(reads, [
    { dealership: "central", limit: "7", sort: "newest" },
    { brand: "r&d motors", limit: "12", sort: "newest" },
  ]);
});

test("an inventory outage hides just the affected vehicle section", async () => {
  for (const failed of ["vehicleType", "dealership", "both"]) {
    intercept = (body, url) => {
      if (body.listings && (failed === "both" || url.searchParams.has(failed))) {
        return new Response("sensitive backend failure", { status: 503 });
      }
    };
    const page = await read("/vehicles/trail");
    assert.equal(page.status, 200);
    expectPage(page, site + "/vehicles/trail");
    assert.match(page.body, /Northline Trail AWD/);
    assert.doesNotMatch(page.body, /sensitive backend failure/);
    assert.equal(page.body.includes("Similar vehicles"), failed === "dealership");
    assert.equal(page.body.includes("More from this dealership"), failed === "vehicleType");
  }
});

test("Sell your car preserves company and branch greetings without exposing listing templates", async () => {
  const greeting = "Hello! Sales & appraisals, please.";
  intercept = (body) => {
    Object.assign(body.contact, { whatsappNumber: "+593995550102", whatsappMessage: greeting });
    Object.assign(body.dealerships.items[1].contact, {
      whatsappNumber: "+593995550103",
      whatsappMessage: "More on {{vehicleTitle}}",
    });
  };
  const page = await read("/sell");
  assert.equal(page.status, 200);
  assert.ok(page.body.includes(whatsAppLink("593995550102", greeting)));
  assert.ok(
    page.body.includes(whatsAppLink("593995550101", "Hello North! Sales & service, please.")),
  );
  assert.match(page.body, /href="https:\/\/wa\.me\/593995550103"/);
  assert.doesNotMatch(page.body, /vehicleTitle/);
});

test("a former dealership slug redirects to its canonical profile", async () => {
  const redirect = await read("/dealerships/old-north");
  assert.equal(redirect.status, 308);
  assert.equal(redirect.location, "/dealerships/north");
  assert.equal(redirect.robots, "noindex, nofollow");
  const filters = "&brand=crest&brand=daybreak&sort=price_desc&limit=24&utm_source=saved";
  const inventory = await read("/vehicles?dealership=old-north" + filters);
  assert.equal(inventory.status, 302);
  assert.equal(inventory.location, "/vehicles?dealership=north" + filters);
  assert.equal(inventory.robots, "noindex, nofollow");
  expectBrand(await read(inventory.location), northBrand);
  for (const slug of ["foreign", "wrong"]) {
    const result = await read("/vehicles?dealership=" + slug);
    assert.equal(result.status, 200);
    assert.equal(result.location, null);
    expectBrand(result, companyBrand);
  }
});

test("stale pages keep the search, repeated filters and campaign while recovering", async () => {
  for (const path of ["/sell", "/dealerships", "/vehicles"]) {
    const query =
      path === "/vehicles" ? "q=catalog&brand=crest&brand=northline&sort=price_asc&limit=24&" : "";
    const stale = await read(path + "?" + query + "offset=99999&utm_source=email");
    assert.equal(stale.status, 302);
    assert.equal(stale.location, path + "?" + query + "utm_source=email");
    assert.equal(stale.robots, "noindex, nofollow");
    assert.equal((await read(stale.location)).status, 200);
  }
  const empty = await read("/vehicles?q=empty&offset=12");
  assert.equal(empty.location, "/vehicles?q=empty");
  assert.match((await read(empty.location)).body, /No vehicles match/);
});

test("dealership pages fail safely when a profile is unavailable or inconsistent", async () => {
  intercept = () => new Response("sensitive backend failure", { status: 503 });
  for (const path of ["/dealerships?offset=6", "/dealerships/north"]) {
    const page = await read(path);
    assert.equal(page.status, 503);
    expectPage(page);
    assert.doesNotMatch(page.body, /sensitive backend failure/);
  }
  intercept = (body) => {
    body.dealerships.offset = 6;
  };
  const stale = await read("/dealerships");
  assert.equal(stale.status, 503);
  expectPage(stale);
  assert.doesNotMatch(stale.body, /north@example\.com/);
});

test("retry links preserve the requested page and respect public API cooldowns", async () => {
  const paths = [
    "/?q=Corolla",
    "/sell?offset=6",
    "/dealerships?offset=6",
    "/dealerships/north",
    "/vehicles?brand=crest&brand=northline&limit=24",
    "/vehicles/inquiry?source=qr",
  ];
  for (const seconds of [null, "3"]) {
    intercept = () =>
      new Response(
        null,
        seconds ? { status: 429, headers: { "Retry-After": seconds } } : { status: 503 },
      );
    for (const path of paths) {
      const failed = await read(path);
      assert.equal(failed.status, 503);
      assert.equal(failed.retryAfter, seconds);
      expectPage(failed);
      const link = failed.body.match(/href="([^"]+)"[^>]*>Try again( in \d+s)?</u);
      assert.equal(link?.[1].replaceAll("&amp;", "&"), path);
      assert.equal(link?.[2], seconds ? " in 3s" : undefined);
      assert.doesNotMatch(failed.body, /<article|No vehicles match/);
    }
  }
  intercept = () => new Response(null, { status: 429 });
  assert.equal((await read("/vehicles")).retryAfter, "30");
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
  assert.match(home.body, /href="\/dealerships"[^>]*>Contact a dealership</);
  assert.doesNotMatch(home.body, /Featured vehicles|View collection|0 results/);
  assert.doesNotMatch(home.body, /<article|href="\/vehicles\?(brand|vehicleType)=/);
});

test("empty searches keep the public company name independently of registration and indexing", async () => {
  process.env.ORIMETRICS_INDEXING_ENABLED = "false";
  for (const scenario of ["registered", "fallback", "foreign", "offline"]) {
    intercept = (body) => {
      if (body.website) {
        if (scenario === "offline") {
          return new Response(null, { status: 503 });
        }
        body.company.name = "Summit Motors";
        if (scenario === "foreign") {
          body.company.slug = "other";
        }
        if (scenario === "fallback") {
          body.website.source = "fallback";
        }
      }
    };
    const page = await read("/vehicles?q=empty");
    assert.equal(page.status, 200, scenario);
    expectPage(page);
    if (scenario === "foreign" || scenario === "offline") {
      assert.doesNotMatch(page.body, /Summit Motors/);
    } else {
      assert.match(page.body, /<title>Vehicles \| Summit Motors<\/title>/);
      if (SITE.name === DEFAULT_NAME) {
        assert.match(page.body, /aria-label="Summit Motors home"/);
      }
    }
  }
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
  assert.equal(page.status, 302);
  const first = new URLSearchParams(filters);
  first.delete("offset");
  assert.equal(page.location, "/vehicles?q=R%26D+Sprint&utm_source=preview&" + first);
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
  for (const path of [
    "/_root.data",
    "/sell.data",
    "/dealerships.data",
    "/dealerships/north.data",
    "/vehicles.data",
    "/vehicles/inquiry.data",
  ]) {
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
  assert.equal((sitemap.body.match(/<loc>/gu) ?? []).length, 3 + directory.length);
  const detail = await read("/vehicles/sample-listing");
  assert.equal(detail.status, 404);
  expectPage(detail);
});
