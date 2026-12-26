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
const branchCity = (name) => (name === "South" ? "Cuenca" : "Quito");
const branches = ["North", "Central", "West", "East", "Valley", "Market", "South"].map((name) => ({
  slug: name.toLowerCase(),
  name,
  city: branchCity(name),
  path: "/d/" + name.toLowerCase(),
  branding,
  contact: { ...contact, publicPhone: null, publicEmail: name.toLowerCase() + "@example.com" },
}));

// Four distinct listings for ?q=catalog, ordered by publication date.
const listed = (title, name, askingPriceUsd, vehicleType, year, mileageKm, overrides = {}) => {
  const [brand, model] = title.split(" ");
  const slug = model.toLowerCase();
  const path = "/vehicles/" + slug;
  const { availability = "available", ...specs } = overrides;
  return {
    ...vehicle,
    title,
    slug,
    path,
    availability,
    askingPriceUsd,
    dealership: { ...vehicle.dealership, slug: name.toLowerCase(), name, city: branchCity(name) },
    specifications: {
      brand,
      model,
      year,
      mileageKm,
      vehicleType,
      transmission: "Automatic",
      fuelType: "Gasoline",
      condition: "used",
      ...specs,
    },
    photos: [{ slug: "front", isCover: true, altText: title, path: path + "/photos/front" }],
  };
};
const catalog = [
  listed("Northline Summit", "North", "28500.00", "SUV", 2024, 24000),
  listed("Daybreak City", "Central", "18900.50", "Hatchback", 2023, 32000, {
    transmission: "Manual",
    availability: "reserved",
  }),
  listed("Crest Touring", "South", "24800.00", "Sedan", 2025, 18500, { fuelType: "Hybrid" }),
  listed("Northline Coast", "South", "31200.00", "SUV", 2026, 0, {
    condition: "new",
    fuelType: "Electric",
  }),
].map((row, i) => ({ ...row, publishedAt: "2026-05-0" + (4 - i) + "T00:00:00Z" }));

const facetsFor = ({ dealership, availability, specifications }) => ({
  dealership: dealership.name,
  city: dealership.city,
  brand: specifications.brand ?? "R&D Motors",
  model: specifications.model ?? "Sprint",
  condition: specifications.condition ?? "used",
  fuelType: specifications.fuelType ?? "Gasoline",
  transmission: specifications.transmission ?? "Automatic",
  vehicleType: specifications.vehicleType ?? "Coupé",
  availability,
});
const rangesFor = ({ askingPriceUsd, specifications }) => ({
  priceUsd: askingPriceUsd,
  year: specifications.year,
  mileageKm: specifications.mileageKm,
});
const bounds = {
  priceUsd: ["priceMin", "priceMax"],
  year: ["yearMin", "yearMax"],
  mileageKm: ["mileageMinKm", "mileageMaxKm"],
};

const collection = (params) => {
  const search = params.get("search");
  const rows = search === "catalog" ? catalog : [vehicle];
  const weight = search === "multiple" ? 13 : 1;
  const keys = Object.keys(facetsFor(vehicle));
  const matches = (skip) =>
    rows.filter((row) => {
      if (search === "empty") {
        return false;
      }
      const labels = facetsFor(row);
      const values = rangesFor(row);
      return (
        keys.every(
          (key) =>
            key === skip ||
            !params.has(key) ||
            params.getAll(key).some((value) => value.toLowerCase() === labels[key].toLowerCase()),
        ) &&
        Object.entries(bounds).every(
          ([key, [min, max]]) =>
            key === skip ||
            ((!params.has(min) || Number(values[key]) >= Number(params.get(min))) &&
              (!params.has(max) || Number(values[key]) <= Number(params.get(max)))),
        )
      );
    });
  // As in the public API, each group ignores its own selections when counting or finding bounds.
  const facets = Object.fromEntries(
    keys.map((key) => {
      const groups = Map.groupBy(matches(key), (row) => facetsFor(row)[key]);
      const options = Array.from(groups, ([label, items]) => ({
        value: label.toLowerCase(),
        label,
        count: items.length * weight,
      }));
      return [key, options.sort((a, b) => a.value.localeCompare(b.value))];
    }),
  );
  const ranges = Object.fromEntries(
    Object.keys(bounds).map((key) => {
      const values = matches(key)
        .map((row) => rangesFor(row)[key])
        .sort((a, b) => Number(a) - Number(b));
      return [key, { min: values[0] ?? null, max: values.at(-1) ?? null }];
    }),
  );
  const sort = params.get("sort") ?? "newest";
  const [field, order] = sort.split("_");
  const results = matches();
  if (field !== "newest") {
    const key = { price: "priceUsd", year: "year", mileage: "mileageKm" }[field];
    results.sort(
      (a, b) =>
        (Number(rangesFor(a)[key]) - Number(rangesFor(b)[key])) * (order === "asc" ? 1 : -1),
    );
  }
  const limit = Number(params.get("limit") ?? 25);
  const offset = Number(params.get("offset"));
  const total = results.length * weight;
  return {
    listings: rows === catalog ? results.slice(offset, offset + limit) : results,
    limit,
    offset,
    total,
    sort,
    hasMore: offset + limit < total,
    facets,
    ranges,
  };
};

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
  const listing = catalog.find((row) => pathname === path + "/" + row.slug);
  if (listing) {
    return send(200, listing);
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
  return send(200, collection(searchParams));
};

if (import.meta.main) {
  createServer(async (req, res) => {
    const response = inventory(req.url, req.headers);
    res.writeHead(response.status, { "content-type": "application/json" });
    res.end(await response.text());
  }).listen(4175, "127.0.0.1");
}
