import type { EnabledInquiryForm, InquirySubmission, InquiryContact } from "@orimetrics/sdk";
import { OrimetricsError, validateInquirySubmission } from "@orimetrics/sdk";

export const emptyDraft = {
  name: "",
  email: "",
  phone: "",
  country: "",
  preferred: "",
  message: "",
  consent: false,
};

export type Draft = typeof emptyDraft;
export type Errors = Partial<Record<keyof Draft, string>>;
export interface Attempt {
  key: string;
  payload: Omit<InquirySubmission, "turnstileToken">;
}

export const prepare = (
  draft: Draft,
  form: EnabledInquiryForm,
  token: string,
): { errors: Errors } | { attempt: Attempt } => {
  const errors: Errors = {};
  const displayName = draft.name.trim();
  const email = draft.email.trim();
  const phone = draft.phone.trim();
  const countryCode = draft.country.trim().toUpperCase();
  const local = phone && !phone.startsWith("+");
  const channel = draft.preferred;
  if (!displayName) {
    errors.name = "Enter your name.";
  }
  if (displayName.length > form.limits.nameMaxCharacters) {
    errors.name = `Use at most ${form.limits.nameMaxCharacters} characters.`;
  }
  if (draft.message.trim().length > form.limits.messageMaxCharacters) {
    errors.message = `Use at most ${form.limits.messageMaxCharacters} characters.`;
  }
  if (!phone && !email) {
    errors[form.limits.maxEmails ? "email" : "phone"] =
      "Enter a contact so the dealership can reply.";
  }
  if (phone && !/\d/u.test(phone)) {
    errors.phone = "Enter a phone number.";
  }
  if (local && !/^[A-Z]{2}$/u.test(countryCode)) {
    errors.country = "Enter a two-letter country code, such as EC.";
  }
  if (
    (channel === "email" && !email) ||
    ((channel === "phone" || channel === "whatsapp") && !phone)
  ) {
    errors.preferred = "Add a matching contact or choose another preference.";
  }
  if (!draft.consent) {
    errors.consent = "Read and acknowledge the privacy notice to continue.";
  }
  if (Object.keys(errors).length) {
    return { errors };
  }

  const contacts: InquiryContact[] = [];
  if (email) {
    contacts.push({ kind: "email", value: email });
  }
  if (phone) {
    contacts.push({ kind: "phone", value: phone, ...(local ? { countryCode } : {}) });
  }
  const payload: Attempt["payload"] = {
    customer: {
      displayName,
      contacts,
      preferredContactChannel:
        channel === "phone" || channel === "whatsapp" || channel === "email" ? channel : null,
    },
    message: draft.message.trim() || null,
    privacyVersion: form.privacyNotice.version,
    privacyAcknowledged: true,
  };
  try {
    validateInquirySubmission({ ...payload, turnstileToken: token }, form);
  } catch {
    return { errors: { name: "Check the form details and try again." } };
  }
  return { attempt: { key: crypto.randomUUID(), payload } };
};

export type Outcome =
  | { status: "idle" | "pending" }
  | { status: "accepted"; message: string }
  | { status: "error"; message: string; action: "edit" | "refresh" | "closed" }
  | { status: "unknown"; message: string; attempt: Attempt; blocked: boolean };

export const failure = (error: unknown, attempt: Attempt, recovering: boolean): Outcome => {
  const status =
    error instanceof OrimetricsError && error.kind === "http" ? error.status : undefined;
  const closed = status === 404 || status === 403;
  if (recovering || !status || status >= 500 || status === 408) {
    const blocked = closed || status === 409;
    return {
      status: "unknown",
      attempt,
      blocked,
      message: blocked
        ? "The form changed or closed. Please check with the dealership before making another inquiry."
        : "Your inquiry may have arrived. Verify again and retry the same request here to avoid sending a duplicate.",
    };
  }
  if (closed) {
    return {
      status: "error",
      action: "closed",
      message: "Online inquiries are no longer available. Please contact the dealership directly.",
    };
  }
  if (status === 409) {
    return {
      status: "error",
      action: "refresh",
      message:
        "The form has changed. Review the latest privacy notice before sending a new request.",
    };
  }
  const message =
    status === 429
      ? "Too many attempts. Please wait before sending again."
      : "Check your contact details and complete verification again.";
  return { status: "error", action: "edit", message };
};
