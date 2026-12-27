export interface SiteEnvironment {
  inquiryOrigin: string | null;
  appraisalOrigin: string | null;
  siteOrigin: string | null;
  indexingEnabled: boolean;
  organizationSlug: string | null;
}

export const isSafeSegment = (value: string): boolean =>
  value.length > 0 &&
  value !== "." &&
  value !== ".." &&
  !/[\s/%\\?#]/u.test(value) &&
  !Array.from(value).some((character) => {
    const code = character.charCodeAt(0);

    return code <= 31 || code === 127;
  });

export const isDealershipSlug = (slug: string) => isSafeSegment(slug) && slug.length <= 200;

export const isLocalApi = (value: string) =>
  /^http:\/\/(localhost|127\.0\.0\.1):\d+$/u.test(value) &&
  URL.canParse(value) &&
  new URL(value).port !== "0";

export const parseEnvironment = (
  values: Readonly<Record<string, string | undefined>>,
): SiteEnvironment => {
  const siteUrl = values.SITE_URL?.trim();
  const organizationSlug = values.ORIMETRICS_ORGANIZATION_SLUG?.trim() || null;
  let siteOrigin: string | null = null;

  if (siteUrl) {
    let url: URL;

    try {
      url = new URL(siteUrl);
    } catch {
      throw new Error("SITE_URL must be an HTTPS origin with no path, query, or credentials.");
    }

    if (
      !/^https:\/\/[^/\\@?#\s*]+\/?$/iu.test(siteUrl) ||
      !url.hostname.includes(".") ||
      url.hostname.endsWith(".") ||
      url.hostname.endsWith(".localhost") ||
      /^\d+\.\d+\.\d+\.\d+$/u.test(url.hostname) ||
      url.hostname.includes("*") ||
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash ||
      url.port
    ) {
      throw new Error("SITE_URL must be an HTTPS origin with no path, query, or credentials.");
    }

    siteOrigin = url.origin;
  }

  if (organizationSlug !== null && !isSafeSegment(organizationSlug)) {
    throw new Error("ORIMETRICS_ORGANIZATION_SLUG must be a single public slug.");
  }

  const inquiryOrigin =
    values.ORIMETRICS_INQUIRIES_ENABLED === "true" && organizationSlug ? siteOrigin : null;
  const appraisalOrigin =
    values.ORIMETRICS_APPRAISALS_ENABLED === "true" && organizationSlug ? siteOrigin : null;
  const indexingEnabled = values.ORIMETRICS_INDEXING_ENABLED === "true";
  return { siteOrigin, organizationSlug, inquiryOrigin, appraisalOrigin, indexingEnabled };
};
