import React from "react";

import type { HeadersFunction, MetaFunction } from "react-router";

import { data, Link } from "react-router";

import { DOCUMENT_HEADERS } from "@app/routing/headers";
import { pageMetadata } from "@app/routing/metadata";

export const loader = () => data(null, { status: 503, headers: DOCUMENT_HEADERS });
export const headers: HeadersFunction = () => DOCUMENT_HEADERS;
export const meta: MetaFunction = () =>
  pageMetadata(
    "Vehicle information unavailable",
    "Vehicle information is temporarily unavailable.",
  );

const VehicleRoute = (): React.JSX.Element => (
  <section aria-labelledby="vehicle-title">
    <h1 id="vehicle-title">Vehicle information is unavailable</h1>
    <p>Please try again later to see this vehicle's details.</p>
    <Link to="/vehicles">Back to vehicles</Link>
  </section>
);

export default VehicleRoute;
