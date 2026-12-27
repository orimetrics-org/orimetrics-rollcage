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
const organization = "/public/o/example-motors";
const noBranding = { primaryColor: null, accentColor: null, logo: null };
const noContact = {
  publicPhone: null,
  publicEmail: null,
  address: null,
  facebookUrl: null,
  instagramUrl: null,
  tiktokUrl: null,
  youtubeUrl: null,
  whatsappNumber: null,
  whatsappMessage: null,
};
const business = {
  company: vehicle.company,
  website: { source: "registered", origin: "https://dealer.example" },
  contact: {
    ...noContact,
    publicPhone: "+593 999",
    publicEmail: "hello@example.com",
    address: "100 Example Boulevard",
    instagramUrl: "https://www.instagram.com/examplemotors",
  },
  branding: {
    primaryColor: "#11253F",
    accentColor: "#749CD1",
    logo: { path: organization + "/branding/logo" },
  },
};
const branchCity = (name) => (name === "South" ? "Cuenca" : "Quito");
const branch = (name) => {
  const slug = name.toLowerCase();
  const base = organization + "/d/" + slug;
  const profile = {
    slug,
    name,
    city: branchCity(name),
    path: base + "/profile",
    branding: noBranding,
    contact: { ...noContact, publicEmail: slug + "@example.com" },
  };
  if (name === "Market") {
    return { ...profile, city: null, contact: noContact };
  }
  if (name !== "North") {
    return profile;
  }
  return {
    ...profile,
    contact: {
      ...profile.contact,
      publicPhone: "+593 2 555 0101",
      address: "123 Example Avenue",
      facebookUrl: "https://www.facebook.com/examplemotorsnorth",
      instagramUrl: "https://www.instagram.com/examplemotorsnorth",
      tiktokUrl: "https://www.tiktok.com/@examplemotorsnorth",
      youtubeUrl: "https://www.youtube.com/@examplemotorsnorth",
      whatsappNumber: "+593995550101",
      whatsappMessage: "Hello North! Sales & service, please.",
    },
    branding: {
      primaryColor: "#17375D",
      accentColor: "#D79D54",
      logo: { path: base + "/branding/logo" },
    },
  };
};
const branches = ["North", "Central", "West", "East", "Valley", "Market", "South"].map(branch);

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
    photos: [
      {
        slug: "front",
        isCover: true,
        altText: title + " from the front",
        path: path + "/photos/front",
      },
    ],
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

const galleryPhotos = (slug) =>
  [
    { slug: "rear", altText: "Rear view", isCover: false },
    { slug: "front", altText: "Front view", isCover: true },
    { slug: "cabin", altText: "Cabin view", isCover: false },
  ].map((photo) => ({ ...photo, path: "/vehicles/" + slug + "/photos/" + photo.slug }));

// Trail and Ridge appear in both collections so the detail page must remove overlaps.
const related = [
  {
    ...listed("Northline Trail AWD", "Valley", "32500.00", "Crossover", 2025, 18240),
    description:
      "One owner since new, with full service history. This all-wheel-drive crossover has a panoramic roof, heated seats and a reversing camera.",
    photos: galleryPhotos("trail"),
  },
  listed("Crest Ridge Hybrid", "Valley", "33400.00", "Crossover", 2025, 12200, {
    fuelType: "Hybrid",
  }),
  listed("Northline Vista", "West", "29950.00", "Crossover", 2024, 27600),
  listed("Daybreak Peak", "South", "35990.00", "Crossover", 2026, 0, { condition: "new" }),
  listed("Crest Drift", "Valley", "26750.00", "Sedan", 2025, 14800),
  listed("Daybreak Metro", "Valley", "18950.00", "Hatchback", 2023, 32100, {
    transmission: "Manual",
  }),
  listed("Northline Range", "Valley", "42800.00", "SUV", 2026, 0, { condition: "new" }),
].map((row, i) => ({ ...row, publishedAt: "2026-06-0" + (7 - i) + "T00:00:00Z" }));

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

const multiple = Array.from({ length: 13 }, (_, index) => ({
  ...vehicle,
  slug: "listing-" + index,
  title: vehicle.title + " " + (index + 1),
}));

const collection = (params) => {
  const search = params.get("search");
  let rows = search === "catalog" ? catalog : [vehicle];
  if (
    !search &&
    (params.get("vehicleType")?.toLowerCase() === "crossover" ||
      params.get("dealership") === "valley")
  ) {
    rows = related;
  }
  if (search === "multiple") {
    rows = multiple;
  }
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
        count: items.length,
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
  const total = results.length;
  return {
    listings: results.slice(offset, offset + limit),
    limit,
    offset,
    total,
    sort,
    hasMore: offset + limit < total,
    facets,
    ranges,
  };
};

const path = organization + "/vehicles";
export const inventory = (url, headers) => {
  const { pathname, searchParams } = new URL(url, "http://localhost");
  const send = (status, body) => Response.json(body, { status });
  if (pathname === "/health") {
    return send(200, {});
  }
  if (headers.cookie || headers.authorization) {
    return send(403, {});
  }
  if (pathname === organization + "/profile") {
    const limit = Number(searchParams.get("limit") ?? 25);
    const offset = Number(searchParams.get("offset"));
    return send(200, {
      ...business,
      dealerships: {
        items: branches.slice(offset, offset + limit),
        total: branches.length,
        limit,
        offset,
        hasMore: offset + limit < branches.length,
      },
    });
  }
  const location = branches.find((item) => item.path === pathname);
  const alias = pathname === organization + "/d/old-north/profile";
  const wrong = pathname === organization + "/d/wrong/profile";
  const foreign = pathname === organization + "/d/foreign/profile";
  if (location || alias || wrong || foreign) {
    const item = { ...(location ?? branches[0]) };
    if (wrong || foreign) {
      item.path = pathname;
    }
    if (foreign) {
      item.slug = "foreign";
    }
    return send(200, {
      ...business,
      company: foreign ? { name: "Foreign dealership", slug: "other" } : business.company,
      dealerships: {
        items: [item],
        total: 1,
        limit: 1,
        offset: 0,
        hasMore: false,
      },
    });
  }
  if (pathname === path + "/sample-listing") {
    return send(200, vehicle);
  }
  const listing = [...catalog, ...related, ...multiple].find(
    (row) => pathname === path + "/" + row.slug,
  );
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
      interestRequestsEnabled: true,
      dealership: { ...vehicle.dealership, publicEmail: "sales@example.com" },
      specifications: {
        ...vehicle.specifications,
        transmission: "Automatic",
        interiorFinish: "Midnight blue leather with contrast stitching",
      },
      photos: galleryPhotos("gallery"),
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
  if (search === "limited") {
    return Response.json({}, { status: 429, headers: { "Retry-After": "3" } });
  }
  return send(200, collection(searchParams));
};

if (import.meta.main) {
  createServer(async (req, res) => {
    const response = inventory(req.url, req.headers);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(await response.text());
  }).listen(4175, "127.0.0.1");
}
