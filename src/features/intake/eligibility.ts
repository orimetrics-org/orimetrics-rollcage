import type {
  EnabledAppraisalForm,
  EnabledInquiryForm,
  InquiriesApi,
  AppraisalsApi,
} from "@orimetrics/sdk";
import type { LoadIntakeProps } from "@features/intake/LoadIntake";

import { createHostedClient } from "@orimetrics/sdk";

type ConfiguredAppraisal = EnabledAppraisalForm & Pick<EnabledInquiryForm, "privacyNotice">;

export type Destination =
  | { kind: "inquiry"; slug: string; form: EnabledInquiryForm; api: InquiriesApi }
  | { kind: "appraisal"; slug: string; form: ConfiguredAppraisal; api: AppraisalsApi };

const configured = (form: EnabledInquiryForm | EnabledAppraisalForm) => {
  const { url, version } = form.privacyNotice;
  if (
    !url ||
    !version?.trim() ||
    !form.limits.nameMaxCharacters ||
    !(form.limits.maxEmails || form.limits.maxPhones)
  ) {
    return null;
  }
  if (!URL.canParse(url)) {
    return null;
  }
  const notice = new URL(url);
  return notice.protocol === "https:" && !notice.username && !notice.password
    ? { url: notice.href, version }
    : null;
};

export const loadIntake = async (
  { organization, origin, kind, slug }: LoadIntakeProps,
  signal: AbortSignal,
): Promise<Destination | null> => {
  const client = createHostedClient(organization);
  if (kind === "appraisal") {
    // The sell loader already checked this company's registered website.
    const form = await client.appraisals.getForm(slug, { signal });
    if (
      !form.enabled ||
      form.company.slug !== organization ||
      form.dealership.slug !== slug ||
      !form.dealership.name.trim() ||
      !form.turnstile.action.trim() ||
      !form.turnstile.siteKey.trim()
    ) {
      return null;
    }
    const privacyNotice = configured(form);
    return privacyNotice
      ? { kind, slug, form: { ...form, privacyNotice }, api: client.appraisals }
      : null;
  }
  const { company, website } = await client.organization.getProfile({ limit: 1, signal });
  if (
    company.slug !== organization ||
    website.source !== "registered" ||
    website.origin !== origin
  ) {
    return null;
  }
  const form = await client.inquiries.getForm(slug, { signal });
  return form.enabled && configured(form) ? { kind, slug, form, api: client.inquiries } : null;
};
