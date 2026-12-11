import React from "react";

import type { HeadersFunction, MetaFunction } from "react-router";

import { data, useSearchParams } from "react-router";

import { DOCUMENT_HEADERS } from "@app/routing/headers";
import { pageMetadata } from "@app/routing/metadata";

import UnavailablePage from "@shared/ui/UnavailablePage/UnavailablePage";

export const loader = () => data(null, { status: 503, headers: DOCUMENT_HEADERS });
export const headers: HeadersFunction = () => DOCUMENT_HEADERS;
export const meta: MetaFunction = () =>
  pageMetadata("Vehicles", "Our vehicle collection will be available soon.");

const VehiclesRoute = (): React.JSX.Element => {
  const [params] = useSearchParams();
  const query = params.get("q") ?? "";
  const hasQuery = Boolean(query.trim());
  const condition = params.get("condition");
  let collection = "Vehicles";
  if (condition === "used") {
    collection = "Used vehicles";
  } else if (condition === "new") {
    collection = "New vehicles";
  }
  return (
    <UnavailablePage
      title={`${collection} will be available soon`}
      description={
        hasQuery
          ? `We can’t search for “${query}” yet. Our online collection is coming soon; no availability has been checked.`
          : "Our online collection is coming soon; no availability has been checked. Please check back soon."
      }
      returnTo={hasQuery ? "/?" + new URLSearchParams({ q: query }) + "#home-search" : "/"}
      returnLabel={hasQuery ? "Edit your search" : "Return home"}
    />
  );
};

export default VehiclesRoute;
