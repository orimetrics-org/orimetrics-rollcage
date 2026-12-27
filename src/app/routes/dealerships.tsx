import React from "react";

import type { Route } from "./+types/dealerships";
import { readDirectory } from "@app/config/dealerships.server";
import { SITE } from "@app/config/site";
import { routeHeaders } from "@app/routing/headers";
import { pageMetadata } from "@app/routing/metadata";
import { DealershipBanner, Directory } from "@features/dealerships/index.dealerships";

export const loader = (args: Route.LoaderArgs) => readDirectory(args);
export const headers = routeHeaders;
export const meta: Route.MetaFunction = ({ loaderData }) =>
  pageMetadata(
    SITE.dealerships.title,
    SITE.dealerships.description,
    loaderData?.state === "ready" ? loaderData.page : undefined,
    { src: SITE.dealerships.image, alt: SITE.dealerships.title },
  );

const DealershipsRoute: React.FC<Route.ComponentProps> = ({ loaderData }) => (
  <>
    <DealershipBanner
      {...SITE.dealerships}
      {...(loaderData.state !== "ready" && { unavailable: loaderData })}
    />
    {loaderData.state === "ready" && <Directory {...loaderData} />}
  </>
);

export default DealershipsRoute;
