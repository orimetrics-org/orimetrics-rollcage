import React from "react";

import type { LoaderFunctionArgs } from "react-router";

import { redirect } from "react-router";

import { isSafeSegment } from "@app/config/environment";
import { getEnvironment } from "@app/config/environment.server";
import { DOCUMENT_HEADERS } from "@app/routing/headers";

export const loader = ({ params, request }: LoaderFunctionArgs) => {
  const { organizationSlug } = getEnvironment();
  const listingSlug = params.listingSlug;

  if (
    !organizationSlug ||
    params.organizationSlug !== organizationSlug ||
    !listingSlug ||
    !isSafeSegment(listingSlug)
  ) {
    throw new Response(null, { status: 404, headers: DOCUMENT_HEADERS });
  }

  return redirect(`/vehicles/${encodeURIComponent(listingSlug)}${new URL(request.url).search}`, {
    status: 308,
    headers: DOCUMENT_HEADERS,
  });
};

const LegacyVehicleRoute = (): React.JSX.Element | null => null;

export default LegacyVehicleRoute;
