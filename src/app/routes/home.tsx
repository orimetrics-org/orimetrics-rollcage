import React from "react";
import type { MetaFunction } from "react-router";
import { SITE } from "@app/config/site";
import { pageMetadata } from "@app/routing/metadata";
import { Home } from "@features/home/index.home";
import { InventoryUnavailable } from "@features/inventory/index.inventory";

export const meta: MetaFunction = () => pageMetadata(SITE.name, SITE.description);
const HomeRoute = (): React.JSX.Element => (
  <Home {...SITE.home} collection={<InventoryUnavailable />} />
);
export default HomeRoute;
