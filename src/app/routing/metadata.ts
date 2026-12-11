import type { MetaDescriptor } from "react-router";

import { SITE } from "@app/config/site";

export const pageMetadata = (title: string, description: string): MetaDescriptor[] => [
  { title: title === SITE.name ? SITE.name : `${title} | ${SITE.name}` },
  { name: "description", content: description },
];
