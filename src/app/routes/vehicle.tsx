import React from "react";

import type { HeadersFunction, MetaFunction } from "react-router";

import { data } from "react-router";

import { DOCUMENT_HEADERS } from "@app/routing/headers";
import { pageMetadata } from "@app/routing/metadata";

import ButtonLink from "@shared/ui/Button/ButtonLink";
import Page from "@shared/ui/Page/Page";

export const loader = () => data(null, { status: 503, headers: DOCUMENT_HEADERS });
export const headers: HeadersFunction = () => DOCUMENT_HEADERS;
export const meta: MetaFunction = () =>
  pageMetadata(
    "Vehicle information unavailable",
    "Vehicle information is temporarily unavailable.",
  );

const VehicleRoute = (): React.JSX.Element => (
  <Page
    title="Vehicle information is unavailable"
    description="Please try again later to see this vehicle's details."
  >
    <div>
      <ButtonLink to="/vehicles" variant="secondary">
        Back to vehicles
      </ButtonLink>
    </div>
  </Page>
);

export default VehicleRoute;
