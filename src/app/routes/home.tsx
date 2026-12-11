import React from "react";
import type { MetaFunction } from "react-router";
import { useSearchParams } from "react-router";
import { SITE } from "@app/config/site";
import { pageMetadata } from "@app/routing/metadata";
import { Home } from "@features/home/index.home";
import { InventoryUnavailable } from "@features/inventory/index.inventory";

export const meta: MetaFunction = () => pageMetadata(SITE.name, SITE.description);
const HomeRoute = (): React.JSX.Element => {
  const [params] = useSearchParams();
  return (
    <Home
      {...SITE.home}
      searchQuery={params.get("q") ?? ""}
      collection={<InventoryUnavailable />}
    />
  );
};
export default HomeRoute;
