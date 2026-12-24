import React from "react";

import type { EnabledInquiryForm } from "@orimetrics/sdk";
import type { Draft, Errors } from "@features/inquiries/submission";

import Checkbox from "@shared/ui/Field/Checkbox";
import SelectField from "@shared/ui/Field/SelectField";
import Textarea from "@shared/ui/Field/Textarea";
import TextField from "@shared/ui/Field/TextField";
import styles from "@features/inquiries/Inquiry.module.css";

interface InquiryFieldsProps {
  pending: boolean;
  form: EnabledInquiryForm;
  draft: Draft;
  errors: Errors;
  update: <K extends keyof Draft>(field: K, value: Draft[K]) => void;
}

const InquiryFields: React.FC<InquiryFieldsProps> = ({ pending, form, draft, errors, update }) => {
  const { limits, privacyNotice } = form;
  const email = limits.maxEmails > 0;
  const phone = limits.maxPhones > 0;
  const local = draft.phone.trim() && !draft.phone.trim().startsWith("+");
  return (
    <fieldset disabled={pending} className={styles.fields}>
      <p className={styles.hint}>
        {phone && email
          ? "Add a phone number or email so the dealership can reply."
          : "Add your contact details so the dealership can reply."}
      </p>
      <TextField
        label="Name"
        required
        autoComplete="name"
        maxLength={limits.nameMaxCharacters}
        value={draft.name}
        onChange={(value) => update("name", value)}
        error={errors.name ?? ""}
      />
      {email && (
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          required={!phone}
          value={draft.email}
          onChange={(value) => update("email", value)}
          error={errors.email ?? ""}
        />
      )}
      {phone && (
        <TextField
          label="Phone"
          type="tel"
          autoComplete="tel"
          required={!email}
          value={draft.phone}
          onChange={(value) => update("phone", value)}
          error={errors.phone ?? ""}
        />
      )}
      {local && (
        <TextField
          label="Phone country"
          hint="Two letters, e.g. EC for Ecuador. Or enter a number starting with +."
          required
          maxLength={2}
          value={draft.country}
          onChange={(value) => update("country", value)}
          error={errors.country ?? ""}
        />
      )}
      <SelectField
        label="Preferred contact method"
        value={draft.preferred}
        onChange={(value) => update("preferred", value)}
        error={errors.preferred ?? ""}
        options={[
          { label: "No preference", value: "" },
          ...(email ? [{ label: "Email", value: "email" }] : []),
          ...(phone
            ? [
                { label: "Phone call", value: "phone" },
                { label: "WhatsApp", value: "whatsapp" },
              ]
            : []),
        ]}
      />
      {limits.messageMaxCharacters > 0 && (
        <Textarea
          label="Message (optional)"
          maxLength={limits.messageMaxCharacters}
          error={errors.message ?? ""}
          value={draft.message}
          onChange={(value) => update("message", value)}
        />
      )}
      <Checkbox
        required
        checked={draft.consent}
        onChange={(value) => update("consent", value)}
        error={errors.consent ?? ""}
        label={
          <>
            I acknowledge the{" "}
            <a href={privacyNotice.url} target="_blank" rel="noopener noreferrer">
              privacy notice
            </a>{" "}
            (version {privacyNotice.version}).
          </>
        }
      />
    </fieldset>
  );
};

export default InquiryFields;
