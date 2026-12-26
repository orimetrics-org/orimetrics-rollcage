import { createServer } from "node:http";

const vehicle = {
  slug: "sample-listing",
  title: "Fixture Motors 2026",
  path: "/vehicles/sample-listing",
  description: "One previous owner",
  askingPriceUsd: "12950.50",
  currency: "USD",
  availability: "reserved",
  company: { name: "Example Motors", slug: "example-motors" },
  dealership: {
    name: "Central",
    slug: "central",
    city: "Quito",
    address: null,
    publicEmail: null,
    publicPhone: "+593 12345",
  },
  specifications: { year: 2026, mileageKm: 0, color: null },
  publishedAt: "2026-01-01T00:00:00Z",
  photos: [],
  interestRequestsEnabled: false,
};
const branding = { primaryColor: null, accentColor: null, logo: null };
const contact = {
  publicPhone: "+593 999",
  publicEmail: null,
  address: null,
  facebookUrl: null,
  instagramUrl: null,
  tiktokUrl: null,
  youtubeUrl: null,
  whatsappNumber: null,
  whatsappMessage: null,
};
const branches = ["North", "Central", "West", "East", "Valley", "Market", "South"].map((name) => ({
  slug: name.toLowerCase(),
  name,
  city: "Quito",
  path: "/d/" + name.toLowerCase(),
  branding,
  contact: { ...contact, publicPhone: null, publicEmail: name.toLowerCase() + "@example.com" },
}));
const range = { min: null, max: null };
const brand = { value: "r&d motors", label: "R&D Motors" };
const vehicleType = { value: "coupé", label: "Coupé" };
const path = "/public/o/example-motors/vehicles";
export const inventory = (url, headers) => {
  const { pathname, searchParams } = new URL(url, "http://localhost");
  const send = (status, body) => Response.json(body, { status });
  if (pathname === "/health") {
    return send(200, {});
  }
  if (headers.cookie || headers.authorization) {
    return send(403, {});
  }
  if (pathname === "/public/o/example-motors/profile") {
    const limit = Number(searchParams.get("limit"));
    const offset = Number(searchParams.get("offset"));
    return send(200, {
      company: vehicle.company,
      website: { source: "registered", origin: "https://dealer.example" },
      contact,
      branding,
      dealerships: {
        items: branches.slice(offset, offset + limit),
        total: branches.length,
        limit,
        offset,
        hasMore: offset + limit < branches.length,
      },
    });
  }
  if (pathname === path + "/sample-listing") {
    return send(200, vehicle);
  }
  if (pathname === path + "/gallery") {
    return send(200, {
      ...vehicle,
      slug: "gallery",
      path: "/vehicles/gallery",
      title: "Northline Grand Touring SUV AWD Limited Edition",
      availability: "available",
      dealership: { ...vehicle.dealership, publicEmail: "sales@example.com" },
      specifications: {
        ...vehicle.specifications,
        transmission: "Automatic",
        interiorFinish: "Midnight blue leather with contrast stitching",
      },
      photos: [
        { slug: "rear", altText: "Rear view", isCover: false },
        { slug: "front", altText: "Front view", isCover: true },
        { slug: "cabin", altText: "Cabin view", isCover: false },
      ].map((photo) => ({ ...photo, path: "/vehicles/gallery/photos/" + photo.slug })),
    });
  }
  if (pathname === path + "/inquiry" || pathname === path + "/coup%C3%A9%26blue") {
    return send(200, {
      ...vehicle,
      slug: "inquiry",
      path: "/vehicles/inquiry",
      interestRequestsEnabled: true,
    });
  }
  if (pathname === path + "/wrong") {
    return send(200, {
      ...vehicle,
      slug: "wrong",
      company: { name: "Foreign dealership", slug: "other" },
    });
  }
  if (pathname === path + "/sold") {
    return send(200, {
      ...vehicle,
      slug: "sold",
      dealership: { ...vehicle.dealership, publicEmail: "sales@example.com" },
      availability: "sold",
      interestRequestsEnabled: true,
    });
  }
  if (pathname !== path) {
    return send(404, {});
  }
  const search = searchParams.get("search");
  if (search === "offline") {
    return send(503, { message: "sensitive backend failure" });
  }
  const limit = Number(searchParams.get("limit"));
  const offset = Number(searchParams.get("offset"));
  const empty =
    search === "empty" ||
    searchParams.get("condition") === "new" ||
    (searchParams.has("brand") && searchParams.get("brand") !== brand.value) ||
    (searchParams.has("vehicleType") && searchParams.get("vehicleType") !== vehicleType.value);
  const many = search === "multiple";
  const total = empty ? 0 : Number(many) * 12 + 1;
  return send(200, {
    listings: empty ? [] : [vehicle],
    limit,
    offset,
    sort: "newest",
    hasMore: many && !empty && offset === 0,
    total,
    facets: {
      dealership: [],
      city: [],
      brand: empty ? [] : [{ ...brand, count: total }],
      model: [],
      condition: [],
      fuelType: [],
      transmission: [],
      vehicleType: empty ? [] : [{ ...vehicleType, count: total }],
      availability: [],
    },
    ranges: { priceUsd: range, year: range, mileageKm: range },
  });
};

if (import.meta.main) {
  createServer(async (req, res) => {
    const response = inventory(req.url, req.headers);
    res.writeHead(response.status, { "content-type": "application/json" });
    res.end(await response.text());
  }).listen(4175, "127.0.0.1");
}
