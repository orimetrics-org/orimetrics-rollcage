interface SiteConfiguration {
  name: string;
  description: string;
  logoSrc: string | null;
  footerLogoSrc: string | null;
  home: {
    title: string;
    description: string;
    availability: string;
    heroImage: string;
    heroImageAlt: string;
    sellTitle: string;
    sellDescription: string;
  };
}
export const SITE: SiteConfiguration = {
  name: "Your dealership",
  description: "Find your next car. Our online vehicle collection is coming soon.",
  logoSrc: null,
  footerLogoSrc: null,
  home: {
    title: "Your next car.\nStarts here.",
    description:
      "From the everyday commute to the road less travelled. Find a vehicle for wherever life takes you.",
    availability: "Our new website is coming soon.",
    heroImage: "/images/hero-suv.webp",
    heroImageAlt: "Illustrative silver SUV in a quiet architectural courtyard",
    sellTitle: "Ready for your next move?",
    sellDescription:
      "Thinking about selling your car? Online appraisal requests will be available soon.",
  },
};
