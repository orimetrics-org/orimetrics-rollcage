import { data, redirect } from "react-router";
import { OrimetricsError } from "@orimetrics/sdk";
import { DOCUMENT_HEADERS } from "@app/routing/headers";
import { siteClient } from "@app/config/environment.server";
import { optionalCompany } from "@app/routing/publication.server";
import type { SiteBrand } from "@theme/branding";

// A saved page can disappear as vehicles sell or locations close. Keep every other selection.
export const firstPage = (path: "/vehicles" | "/sell" | "/dealerships", url: URL) => {
  const query = new URLSearchParams(url.search);
  query.delete("offset");
  return redirect(query.size ? path + "?" + query : path, { headers: DOCUMENT_HEADERS });
};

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
  const retryAfterSeconds =
    error instanceof OrimetricsError
      ? Math.ceil((error.retryAfterMs ?? (error.status === 429 ? 30_000 : 0)) / 1000)
      : 0;
  if (retryAfterSeconds) {
    headers.set("Retry-After", String(retryAfterSeconds));
  }
  return data({ state: "failed" as const, brand, retryAfterSeconds }, { status: 503, headers });
};

export const missing = async (request: Request, brand?: SiteBrand | null): Promise<never> => {
  throw data(
    { brand: brand === undefined ? await errorBrand(request) : brand },
    { status: 404, headers: DOCUMENT_HEADERS },
  );
};
