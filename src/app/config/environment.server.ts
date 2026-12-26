import { createHostedClient, createOrimetricsClient } from "@orimetrics/sdk";
import { isSafeSegment, parseEnvironment } from "@app/config/environment";

export const getEnvironment = () => {
  try {
    return parseEnvironment(process.env);
  } catch {
    // A broken launch setting must not expose its value or disable otherwise valid inventory.
    const slug = process.env.ORIMETRICS_ORGANIZATION_SLUG?.trim();
    return parseEnvironment(
      slug && isSafeSegment(slug) ? { ORIMETRICS_ORGANIZATION_SLUG: slug } : {},
    );
  }
};

const servesSite = (request: Request, origin: string) => {
  if (
    process.env.NODE_ENV !== "production" ||
    (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production")
  ) {
    return false;
  }
  const url = new URL(request.url);
  const host = request.headers.get("host")?.toLowerCase();
  if (host && host !== url.host && host !== url.hostname + ":443") {
    return false;
  }
  // react-router-serve sees HTTP behind a TLS terminator. Only an explicitly trusted,
  // private ingress can supply the scheme. Forwarded host names are never used.
  if (
    url.protocol === "http:" &&
    process.env.ORIMETRICS_HTTPS_PROXY === "true" &&
    request.headers.get("x-forwarded-proto") === "https" &&
    host === url.host
  ) {
    url.protocol = "https:";
  }
  return url.origin === origin;
};

export const siteClient = (request: Request) => {
  const settings = getEnvironment();
  const { organizationSlug, siteOrigin } = settings;
  if (!organizationSlug) {
    return null;
  }
  const baseUrl = process.env.ORIMETRICS_LOCAL_API;
  if (baseUrl && !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/u.test(baseUrl)) {
    throw new Error("ORIMETRICS_LOCAL_API must be a loopback HTTP origin with a port.");
  }
  const api = baseUrl
    ? createOrimetricsClient({ organizationSlug, baseUrl })
    : createHostedClient(organizationSlug);
  const origin = !baseUrl && siteOrigin && servesSite(request, siteOrigin) ? siteOrigin : null;
  return {
    ...settings,
    organizationSlug,
    origin,
    vehicles: api.vehicles,
    organization: api.organization,
    dealerships: api.dealerships,
  };
};

export type SiteClient = NonNullable<ReturnType<typeof siteClient>>;
