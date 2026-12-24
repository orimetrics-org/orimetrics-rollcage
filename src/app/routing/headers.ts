import type { HeadersFunction } from "react-router";

export const PREVIEW = "noindex, nofollow";
export const LIVE = "index, follow";

export const DOCUMENT_HEADERS = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": PREVIEW,
} as const;

export const routeHeaders: HeadersFunction = ({ loaderHeaders, errorHeaders }) =>
  errorHeaders || !loaderHeaders.has("X-Robots-Tag") ? DOCUMENT_HEADERS : loaderHeaders;
