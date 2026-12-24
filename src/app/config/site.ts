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
    sellDescription: "Thinking about selling your car? Find a dealership to review your vehicle.",
    sellingSteps: [
      {
        title: "Share your vehicle",
        description: "Have the make, model, year, location and condition ready.",
      },
      {
        title: "Request an appraisal",
        description: "Choose a dealership and send your details online where available.",
      },
      {
        title: "Discuss the next steps",
        description:
          "An appraisal request starts a conversation. It is not an offer or a guaranteed valuation.",
      },
    ],
    guide: {
      title: "Choose with a clearer picture",
      items: [
        {
          title: "Look at the details",
          description:
            "Compare the year, mileage, transmission, and specifications that fit your day-to-day driving.",
        },
        {
          title: "Take a closer look",
          description:
            "Review the photos and note any questions you want to ask about a vehicle’s condition.",
        },
        {
          title: "Talk it through",
          description:
            "Confirm availability and the next steps with the dealership before making a decision.",
        },
      ],
    },
    faq: {
      title: "A few things to know.",
      description: "Before you start your next journey.",
      items: [
        {
          question: "When can I browse the vehicle collection?",
          answer:
            "Open Vehicles to see published photos, specifications, prices and availability. Confirm details with the dealership before visiting.",
        },
        {
          question: "Will I be able to sell my car?",
          answer:
            "Open Sell your car to see available locations. Where online requests are enabled, choose a dealership and describe your vehicle. An appraisal request is not a valuation or an offer.",
        },
        {
          question: "Can I reserve a vehicle online?",
          answer:
            "Online reservations are not available. Contact the dealership to confirm availability and arrange the next steps.",
        },
      ],
    },
  },
  footer: {
    description: "A place to start your next journey.",
    closingLine: "Every journey starts somewhere.",
  },
};
