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
  pageMetadata("Vehicles", "Our vehicle collection will be available soon.");

const VehiclesRoute = (): React.JSX.Element => (
  <Page
    title="Vehicles will be available soon"
    description="Please check back soon to explore our vehicle collection."
  >
    <div>
      <ButtonLink to="/" variant="secondary">
        Return home
      </ButtonLink>
    </div>
  </Page>
);

export default VehiclesRoute;
