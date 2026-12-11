import React from "react";

import type { HeadersFunction, MetaFunction } from "react-router";

import { data, Link } from "react-router";

import { DOCUMENT_HEADERS } from "@app/routing/headers";
import { pageMetadata } from "@app/routing/metadata";

export const loader = () => data(null, { status: 503, headers: DOCUMENT_HEADERS });
export const headers: HeadersFunction = () => DOCUMENT_HEADERS;
export const meta: MetaFunction = () =>
  pageMetadata("Vehicles", "Our vehicle collection will be available soon.");

const VehiclesRoute = (): React.JSX.Element => (
  <section aria-labelledby="vehicles-title">
    <h1 id="vehicles-title">Vehicles will be available soon</h1>
    <p>Please check back soon to explore our vehicle collection.</p>
    <Link to="/">Return home</Link>
  </section>
);

export default VehiclesRoute;
