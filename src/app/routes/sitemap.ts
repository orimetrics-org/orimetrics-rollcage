import type { LoaderFunctionArgs } from "react-router";
import { crawlerResponse } from "@app/routing/crawlers.server";

export const loader = ({ request }: LoaderFunctionArgs) => crawlerResponse(request, "sitemap");
