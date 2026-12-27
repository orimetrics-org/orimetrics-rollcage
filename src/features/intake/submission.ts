import type { AppraisalVehicle, InquirySubmission, InquiryContact } from "@orimetrics/sdk";
import type { PhotoSession } from "@features/intake/photos/transfers";
import { emptySelection } from "@features/intake/photos/selection";
import { validPhone } from "@features/intake/phone";
import type { Destination } from "@features/intake/eligibility";
import {
  OrimetricsError,
  validateAppraisalSubmission,
  validateInquirySubmission,
} from "@orimetrics/sdk";

export const emptyDraft = {
  photos: emptySelection,
  brand: "",
  model: "",
  year: "",
  city: "",
  condition: "",
  vin: "",
  licensePlate: "",
  odometerValue: "",
  odometerUnit: "km",
  expectedPriceUsd: "",
  name: "",
  email: "",
  emailLabel: "",
  phone: "",
  phoneLabel: "",
  country: "",
  preferred: "",
  message: "",
  consent: false,
};

export type Draft = typeof emptyDraft;
export type Errors = Partial<Record<keyof Draft, string>>;
interface Acceptance {
  message: string;
  reference?: string;
  photos?: PhotoSession;
}

export interface Attempt {
  hasPhotos?: boolean;
  // Pin the SDK destination, business payload and UUID together, even after a lost reply.
  send: (token: string) => Promise<Acceptance>;
}

const contactValues = (draft: Draft) => {
  const phone = draft.phone.trim();
  return {
    displayName: draft.name.trim(),
    email: draft.email.trim(),
    emailLabel: draft.emailLabel.trim(),
    phone,
    phoneLabel: draft.phoneLabel.trim(),
    countryCode: draft.country.trim().toUpperCase(),
    local: Boolean(phone) && !phone.startsWith("+"),
    channel: draft.preferred,
    message: draft.message.trim(),
  };
};

type ContactValues = ReturnType<typeof contactValues>;

const validUnit = (unit: string) => unit === "km" || unit === "mi";

const validateFields = (draft: Draft, contact: ContactValues, destination: Destination): Errors => {
  const { form } = destination;
  const errors: Errors = {};
  if (destination.kind === "appraisal") {
    if (draft.photos.error) {
      errors.photos = draft.photos.error;
    }
    for (const key of ["brand", "model", "city", "condition"] as const) {
      if (!draft[key].trim()) {
        errors[key] = "Enter this vehicle detail.";
      }
    }
    if (!/^\d{4,5}$/u.test(draft.year) || Number(draft.year) < 1886 || Number(draft.year) > 32767) {
      errors.year = "Enter a valid model year, such as 2022.";
    }
    for (const key of ["vin", "licensePlate"] as const) {
      if (draft[key].trim().length > 100) {
        errors[key] = "Use at most 100 characters.";
      }
    }
    const reading = draft.odometerValue.trim();
    if (reading && (!/^\d+$/u.test(reading) || Number(reading) > 2147483647)) {
      errors.odometerValue = "Enter a whole number from 0 to 2,147,483,647.";
    }
    if (reading && !validUnit(draft.odometerUnit)) {
      errors.odometerUnit = "Choose kilometres or miles.";
    }
    const price = draft.expectedPriceUsd.trim();
    if (price && (!/^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/u.test(price) || !/[1-9]/u.test(price))) {
      errors.expectedPriceUsd = "Enter a positive amount in USD, such as 12500.50.";
    }
  }
  const { displayName, email, phone, countryCode, local, channel } = contact;
  if (!displayName) {
    errors.name = "Enter your name.";
  }
  if (displayName.length > form.limits.nameMaxCharacters) {
    errors.name = `Use at most ${form.limits.nameMaxCharacters} characters.`;
  }
  if (contact.message.length > form.limits.messageMaxCharacters) {
    errors.message = `Use at most ${form.limits.messageMaxCharacters} characters.`;
  }
  if (!phone && !email) {
    errors[form.limits.maxEmails ? "email" : "phone"] =
      "Enter a contact so the dealership can reply.";
  }
  // Native email inputs also accept single-label domains, which Engine rejects.
  if (
    email &&
    (!/^[^\s@.][^\s@]*@[^\s@]+\.[a-z]{2,}$/iu.test(email) ||
      email.includes("..") ||
      email.includes(".@"))
  ) {
    errors.email = "Enter a complete email address, such as name@example.com.";
  }
  if (local && !countryCode) {
    errors.country = "Choose the country for this number.";
  } else if (phone && !validPhone(phone, local ? countryCode : null)) {
    errors.phone = local
      ? "Check the number and its country."
      : "Enter a valid number with its international calling code.";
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
  return errors;
};

const contactPayload = (
  contact: ContactValues,
  privacyVersion: string,
): Omit<InquirySubmission, "turnstileToken"> => {
  const { displayName, email, emailLabel, phone, phoneLabel, countryCode, local, channel } =
    contact;
  const contacts: InquiryContact[] = [];
  if (email) {
    contacts.push({ kind: "email", value: email, ...(emailLabel && { label: emailLabel }) });
  }
  if (phone) {
    contacts.push({
      kind: "phone",
      value: phone,
      ...(local && { countryCode }),
      ...(phoneLabel && { label: phoneLabel }),
    });
  }
  return {
    customer: {
      displayName,
      contacts,
      preferredContactChannel:
        channel === "phone" || channel === "whatsapp" || channel === "email" ? channel : null,
    },
    message: contact.message || null,
    privacyVersion,
    privacyAcknowledged: true,
  };
};

export const prepare = (
  draft: Draft,
  destination: Destination,
  token: string,
): { errors: Errors } | { attempt: Attempt } => {
  const contact = contactValues(draft);
  const errors = validateFields(draft, contact, destination);
  if (Object.keys(errors).length) {
    return { errors };
  }
  const payload = contactPayload(contact, destination.form.privacyNotice.version);
  const options = { idempotencyKey: crypto.randomUUID() };
  const { slug } = destination;
  try {
    if (destination.kind === "appraisal") {
      const vin = draft.vin.trim();
      const licensePlate = draft.licensePlate.trim();
      const reading = draft.odometerValue.trim();
      const { odometerUnit } = draft;
      const expectedPriceUsd = draft.expectedPriceUsd.trim();
      const vehicle: AppraisalVehicle = {
        submittedBrand: draft.brand.trim(),
        submittedModel: draft.model.trim(),
        modelYear: Number(draft.year),
        submittedCity: draft.city.trim(),
        conditionDescription: draft.condition.trim(),
        ...(vin && { vin }),
        ...(licensePlate && { licensePlate }),
        ...(reading && validUnit(odometerUnit) && { odometerValue: Number(reading), odometerUnit }),
        ...(expectedPriceUsd && { expectedPriceUsd }),
      };
      const files = draft.photos.items;
      const submission = {
        ...payload,
        vehicle,
        ...(files.length ? { photos: files.map(({ declared }) => declared) } : {}),
      };
      validateAppraisalSubmission({ ...submission, turnstileToken: token }, destination.form);
      const submit = (turnstileToken: string, signal?: AbortSignal) =>
        destination.api.submit(
          slug,
          { ...submission, turnstileToken },
          signal ? { ...options, signal } : options,
        );
      return {
        attempt: {
          hasPhotos: files.length > 0,
          send: async (turnstileToken) => {
            const receipt = await submit(turnstileToken);
            if (!receipt.reference.trim()) {
              throw new Error("Missing appraisal reference");
            }
            const message = `Keep reference ${receipt.reference} for follow-up with ${destination.form.dealership.name}. The dealership will review your details before discussing a value.`;
            return {
              message,
              reference: receipt.reference,
              ...(files.length ? { photos: { files, destination, receipt, replay: submit } } : {}),
            };
          },
        },
      };
    }
    validateInquirySubmission({ ...payload, turnstileToken: token }, destination.form);
    return {
      attempt: {
        send: async (turnstileToken) => {
          await destination.api.submit(slug, { ...payload, turnstileToken }, options);
          return {
            message: "The dealership received your inquiry. This does not reserve the vehicle.",
          };
        },
      },
    };
  } catch {
    return { errors: { name: "Check the form details and try again." } };
  }
};

export type Outcome =
  | { status: "idle" | "pending" }
  | ({ status: "accepted" } & Acceptance)
  | { status: "error"; message: string; action: "edit" | "editPhotos" | "refresh" | "closed" }
  | { status: "unknown"; message: string; attempt: Attempt; blocked: boolean };

export const failure = (error: unknown, attempt: Attempt, recovering: boolean): Outcome => {
  const status =
    error instanceof OrimetricsError && error.kind === "http" ? error.status : undefined;
  const closed = status === 404 || status === 403 || status === 402;
  if (recovering || !status || status >= 500 || status === 408) {
    const blocked = closed || status === 409;
    return {
      status: "unknown",
      attempt,
      blocked,
      message: blocked
        ? "The form changed or closed. Please check with the dealership before making another request."
        : "Your request may have arrived. Verify again and retry the same request here to avoid sending a duplicate.",
    };
  }
  if (closed) {
    return {
      status: "error",
      action: "closed",
      message: "Online requests are no longer available. Please contact the dealership directly.",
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
  // Both a failed challenge and changed upload limits can produce a validation rejection.
  if (status === 422 && attempt.hasPhotos) {
    return {
      status: "error",
      action: "editPhotos",
      message:
        "Check your details and verify again. You can also refresh the photo limits before resending.",
    };
  }
  const message =
    status === 429
      ? "Too many attempts. Please wait before sending again."
      : "Check your details and complete verification again.";
  return { status: "error", action: "edit", message };
};
