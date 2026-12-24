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
): MetaDescriptor[] => {
  const name = page?.name ?? SITE.name;
  const label = title.trim() || name;
  const tags: MetaDescriptor[] = [
    { title: label === name ? name : `${label} | ${name}` },
    { name: "description", content: description.trim() || SITE.description },
    { name: "robots", content: page?.canonical ? LIVE : PREVIEW },
  ];
  if (page?.canonical) {
    tags.push({ tagName: "link", rel: "canonical", href: page.canonical });
  }
  return tags;
};
