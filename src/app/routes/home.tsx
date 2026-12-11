import React from "react";
import type { MetaFunction } from "react-router";
import { SITE } from "@app/config/site";
import { pageMetadata } from "@app/routing/metadata";
import { Home } from "@features/home/index.home";
import { InventoryUnavailable } from "@features/inventory/index.inventory";

export const meta: MetaFunction = () => pageMetadata(SITE.name, SITE.description);
const HomeRoute = (): React.JSX.Element => (
  <Home
    title={SITE.home.title}
    description={SITE.home.description}
    availability={SITE.home.availability}
    heroImage={SITE.home.heroImage}
    heroImageAlt={SITE.home.heroImageAlt}
    sellTitle={SITE.home.sellTitle}
    sellDescription={SITE.home.sellDescription}
    collection={<InventoryUnavailable />}
  />
);
export default HomeRoute;
