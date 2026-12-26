import { data } from "react-router";
import { OrimetricsError } from "@orimetrics/sdk";
import { DOCUMENT_HEADERS } from "@app/routing/headers";
import { siteClient } from "@app/config/environment.server";
import { optionalCompany } from "@app/routing/publication.server";
import type { SiteBrand } from "@theme/branding";

export const errorBrand = async (request: Request) => {
  const api = siteClient(request);
  if (!api) {
    return null;
  }
  return (await optionalCompany(api, request.signal))?.brand ?? null;
};

export const failed = (error: unknown, request: Request, brand: SiteBrand | null = null) => {
  if (request.signal.aborted) {
    throw error;
  }
  const headers = new Headers(DOCUMENT_HEADERS);
  if (error instanceof OrimetricsError && error.retryAfterMs) {
    headers.set("Retry-After", String(Math.ceil(error.retryAfterMs / 1000)));
  }
  return data({ state: "failed" as const, brand }, { status: 503, headers });
};

export const missing = async (request: Request, brand?: SiteBrand | null): Promise<never> => {
  throw data(
    { brand: brand === undefined ? await errorBrand(request) : brand },
    { status: 404, headers: DOCUMENT_HEADERS },
  );
};
