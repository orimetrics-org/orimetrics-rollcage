import { data } from "react-router";
import { OrimetricsError } from "@orimetrics/sdk";
import { DOCUMENT_HEADERS } from "@app/routing/headers";

export const failed = (error: unknown, request: Request) => {
  if (request.signal.aborted) {
    throw error;
  }
  const headers = new Headers(DOCUMENT_HEADERS);
  if (error instanceof OrimetricsError && error.retryAfterMs) {
    headers.set("Retry-After", String(Math.ceil(error.retryAfterMs / 1000)));
  }
  return data({ state: "failed" as const }, { status: 503, headers });
};

export const missing = (): never => {
  throw new Response(null, { status: 404, headers: DOCUMENT_HEADERS });
};
