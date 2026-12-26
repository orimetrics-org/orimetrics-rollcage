import type { OrganizationProfile, PublicBranding, PublicDealership } from "@orimetrics/sdk";
import type { SiteClient } from "@app/config/environment.server";
import { isDealershipSlug } from "@app/config/environment";
import { brandColor } from "@theme/branding";

// A logo path indicates availability only. The SDK owns the actual public URL.
export const publicBranding = (branding: PublicBranding, logoUrl: () => string) => ({
  logo: branding.logo ? logoUrl() : null,
  primary: brandColor(branding.primaryColor),
  accent: brandColor(branding.accentColor),
});

type Branding = ReturnType<typeof publicBranding>;

const withDefaults = (preferred: Branding, fallback: Branding) => ({
  logo: preferred.logo ?? fallback.logo,
  primary: preferred.primary ?? fallback.primary,
  accent: preferred.accent ?? fallback.accent,
});

export const siteBrand = (
  api: SiteClient,
  profile: OrganizationProfile,
  location?: PublicDealership,
) => {
  const company = publicBranding(profile.branding, api.organization.logoUrl);
  const { items, total, offset } = profile.dealerships;
  // Only an organization response can establish that a site has a single branch.
  const sole = total === 1 && offset === 0 && items.length === 1 ? items[0] : undefined;
  const branch = location ?? sole;
  const name = profile.company.name.trim();
  if (!branch || !isDealershipSlug(branch.slug) || !branch.name.trim()) {
    return { name, ...company };
  }
  const local = publicBranding(branch.branding, () => api.dealerships.logoUrl(branch.slug));
  return { name, ...(location ? withDefaults(local, company) : withDefaults(company, local)) };
};
