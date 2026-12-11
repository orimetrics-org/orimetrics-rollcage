import React from "react";

import { DOCUMENT_HEADERS } from "@app/routing/headers";

export const loader = (): never => {
  throw new Response(null, { status: 404, headers: DOCUMENT_HEADERS });
};

const NotFoundRoute = (): React.JSX.Element | null => null;

export default NotFoundRoute;
