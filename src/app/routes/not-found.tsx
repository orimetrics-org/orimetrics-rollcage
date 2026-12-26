import React from "react";

import type { LoaderFunctionArgs } from "react-router";
import { missing } from "@app/routing/responses.server";

export const loader = ({ request }: LoaderFunctionArgs) => missing(request);

const NotFoundRoute = (): React.JSX.Element | null => null;

export default NotFoundRoute;
