import type { HomeContent } from "@features/home/index.home";

interface SiteConfiguration {
  name: string;
  description: string;
  logoSrc: string | null;
  footerLogoSrc: string | null;
  home: HomeContent;
  footer: { description: string; closingLine: string };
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
    availability: "Vehicle search is not available yet. Our online collection is coming soon.",
    heroImage: "/images/hero-suv.webp",
    heroImageAlt: "Illustrative silver SUV in a quiet architectural courtyard",
    collectionTitle: "Explore the collection",
    collectionDescription: "Find the details that matter to your next drive.",
    sellTitle: "Ready for your next move?",
    sellDescription:
      "Thinking about selling your car? Online appraisal requests will be available soon.",
    sellingSteps: [
      {
        title: "Share your vehicle",
        description: "Prepare its details, mileage, and recent photos.",
      },
      {
        title: "Request an appraisal",
        description: "Once requests open, send your details for the dealership to review.",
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
            "Our online collection is being prepared. Please check back soon for vehicle photos, specifications, prices, and availability.",
        },
        {
          question: "Will I be able to sell my car?",
          answer:
            "Online appraisal requests are coming soon. You will be able to share your vehicle details and photos for a dealership to review. An appraisal request is not a valuation or an offer.",
        },
        {
          question: "Can I reserve a vehicle online?",
          answer:
            "Online reservations are not available. Once vehicle inquiries are enabled, you will be able to ask the dealership about a vehicle and arrange the next steps.",
        },
      ],
    },
  },
  footer: {
    description:
      "A place to start your next journey. Our online vehicle collection is coming soon.",
    closingLine: "Every journey starts somewhere.",
  },
};
