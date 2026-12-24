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
const range = { min: null, max: null };
const path = "/public/o/example-motors/vehicles";
createServer((req, res) => {
  const { pathname, searchParams } = new URL(req.url, "http://localhost");
  const send = (status, body) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };
  if (pathname === "/health") {
    return send(200, {});
  }
  if (req.headers.cookie || req.headers.authorization) {
    return send(403, {});
  }
  if (pathname === path + "/sample-listing") {
    return send(200, vehicle);
  }
  if (pathname === path + "/inquiry") {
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
  const empty = search === "empty" || searchParams.get("condition") === "new";
  const many = search === "multiple";
  return send(200, {
    listings: empty ? [] : [vehicle],
    limit,
    offset,
    sort: "newest",
    hasMore: many && offset === 0,
    total: empty ? 0 : Number(many) * 12 + 1,
    facets: {
      dealership: [],
      city: [],
      brand: [],
      model: [],
      condition: [],
      fuelType: [],
      transmission: [],
      vehicleType: [],
      availability: [],
    },
    ranges: { priceUsd: range, year: range, mileageKm: range },
  });
}).listen(4175, "127.0.0.1");
