import type { HomeContent } from "@features/home/index.home";

interface SiteConfiguration {
  name: string;
  description: string;
  logoSrc: string | null;
  footerLogoSrc: string | null;
  home: HomeContent;
  footer: { description: string; closingLine: string };
}
export const DEFAULT_NAME = "Your dealership";

export const SITE: SiteConfiguration = {
  name: DEFAULT_NAME,
  description: "Explore vehicles and find your next car.",
  logoSrc: null,
  footerLogoSrc: null,
  home: {
    title: "Your next car.\nStarts here.",
    description:
      "From the everyday commute to the road less travelled. Find a vehicle for wherever life takes you.",
    availability: "Vehicle search is not available yet. Our online collection is coming soon.",
    heroImage: "/images/hero-suv.webp",
    heroImageAlt: "Illustrative silver SUV in a quiet architectural courtyard",
    collectionTitle: "Explore the collection",
    collectionDescription: "Find the details that matter to your next drive.",
    sellTitle: "Ready for your next move?",
    sellDescription: "Get in touch about a vehicle appraisal.",
  },
  footer: {
    description: "A place to start your next journey.",
    closingLine: "Every journey starts somewhere.",
  },
};
