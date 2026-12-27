import type { HomeContent } from "@features/home/index.home";

interface SiteConfiguration {
  name: string;
  description: string;
  logoSrc: string | null;
  footerLogoSrc: string | null;
  faviconSrc: string | null;
  usePublicColors: boolean;
  inventoryImage: string;
  sell: { title: string; description: string; image: string };
  dealerships: { title: string; description: string; image: string };
  home: HomeContent;
  footer: { description: string; closingLine: string };
}
export const DEFAULT_NAME = "Your dealership";

export const SITE: SiteConfiguration = {
  name: DEFAULT_NAME,
  description: "Explore vehicles and find your next car.",
  logoSrc: null,
  footerLogoSrc: null,
  faviconSrc: null,
  usePublicColors: true,
  inventoryImage: "/images/inventory.webp",
  dealerships: {
    title: "Our dealerships",
    description: "Get in touch with our teams and explore the vehicles at each location.",
    image: "/images/dealerships.webp",
  },
  sell: {
    title: "Sell your car",
    description: "Share your car’s details and asking price with our appraisal team.",
    image: "/images/appraisal.webp",
  },
  home: {
    title: "Your next car\nstarts here.",
    description: "For the daily drive and the long way home.",
    availability: "Vehicle search is coming soon.",
    heroImage: "/images/hero-coast.webp",
    heroImageAlt: "Silver coupe on a coastal road at dusk",
    collectionTitle: "Explore the collection",
    featuredTitle: "Featured vehicles",
    collectionDescription: "The latest additions to our collection.",
    brandTitle: "Explore by brand",
    typeTitle: "Browse by type",
    sellTitle: "What’s your car worth?",
    sellDescription: "Talk to our team about a vehicle appraisal.",
    sellImage: "/images/appraisal.webp",
  },
  footer: {
    description: "See you on the road.",
    closingLine: "All rights reserved.",
  },
};
