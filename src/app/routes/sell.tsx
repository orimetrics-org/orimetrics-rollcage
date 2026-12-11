import React from "react";
import type { HeadersFunction, MetaFunction } from "react-router";
import { data } from "react-router";
import { DOCUMENT_HEADERS } from "@app/routing/headers";
import { pageMetadata } from "@app/routing/metadata";
import UnavailablePage from "@shared/ui/UnavailablePage/UnavailablePage";

export const loader = () => data(null, { status: 503, headers: DOCUMENT_HEADERS });
export const headers: HeadersFunction = () => DOCUMENT_HEADERS;
export const meta: MetaFunction = () =>
  pageMetadata("Sell your car", "Online appraisal requests will be available soon.");
const SellRoute = (): React.JSX.Element => (
  <UnavailablePage
    title="A new beginning for your car."
    description="Online appraisal requests are coming soon. You will be able to share your vehicle details and photos for a dealership to review."
    returnTo="/"
    returnLabel="Return home"
  />
);
export default SellRoute;
