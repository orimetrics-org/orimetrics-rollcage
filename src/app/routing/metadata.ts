import type { MetaDescriptor } from "react-router";
import { SITE } from "@app/config/site";
import { LIVE, PREVIEW } from "@app/routing/headers";

export interface Publication {
  name: string;
  canonical: string | null;
}

export const pageMetadata = (
  title: string,
  description: string,
  page?: Publication,
  image?: { src: string; alt: string },
): MetaDescriptor[] => {
  const name = page?.name ?? SITE.name;
  const label = title.trim() || name;
  const heading = label === name ? name : `${label} | ${name}`;
  const summary = description.trim() || SITE.description;
  const tags: MetaDescriptor[] = [
    { title: heading },
    { name: "description", content: summary },
    { name: "robots", content: page?.canonical ? LIVE : PREVIEW },
  ];
  if (page?.canonical) {
    tags.push(
      { tagName: "link", rel: "canonical", href: page.canonical },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: name },
      { property: "og:title", content: heading },
      { property: "og:description", content: summary },
      { property: "og:url", content: page.canonical },
    );
    if (image?.src && URL.canParse(image.src, page.canonical)) {
      const url = new URL(image.src, page.canonical);
      if (url.protocol === "https:" && !url.username && !url.password) {
        tags.push(
          { property: "og:image", content: url.href },
          { property: "og:image:alt", content: image.alt },
        );
      }
    }
  }
  return tags;
};
