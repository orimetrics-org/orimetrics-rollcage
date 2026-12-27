import React from "react";

import { photoPolicy } from "@features/intake/photos/selection";
import { phoneCountries } from "@features/intake/phone";
import type { Destination } from "@features/intake/eligibility";
import type { Draft, Errors } from "@features/intake/submission";

import AppraisalFields from "@features/intake/AppraisalFields";
import InquiryMessage from "@features/intake/InquiryMessage";
import Icon from "@shared/ui/Icon/Icon";
import Checkbox from "@shared/ui/Field/Checkbox";
import SelectField from "@shared/ui/Field/SelectField";
import Textarea from "@shared/ui/Field/Textarea";
import TextField from "@shared/ui/Field/TextField";
import styles from "@features/intake/Intake.module.css";

interface IntakeFieldsProps {
  destination: Destination;
  pending: boolean;
  draft: Draft;
  errors: Errors;
  update: <K extends keyof Draft>(field: K, value: Draft[K]) => void;
}

const IntakeFields: React.FC<IntakeFieldsProps> = ({
  destination,
  pending,
  draft,
  errors,
  update,
}) => {
  const appraisal = destination.kind === "appraisal";
  const policy = appraisal ? photoPolicy(destination.form.photos) : null;
  const { limits, privacyNotice } = destination.form;
  const email = limits.maxEmails > 0;
  const phone = limits.maxPhones > 0;
  const local = draft.phone.trim() && !draft.phone.trim().startsWith("+");
  return (
    <fieldset disabled={pending} className={styles.fields}>
      {appraisal && (
        <AppraisalFields draft={draft} errors={errors} policy={policy} update={update} />
      )}
      {!appraisal && limits.messageMaxCharacters > 0 && (
        <div className={styles.group}>
          <InquiryMessage
            limit={limits.messageMaxCharacters}
            value={draft.message}
            error={errors.message ?? ""}
            onChange={(value) => update("message", value)}
          />
        </div>
      )}
      <div className={styles.group}>
        <h3
          className={styles.heading}
          id={appraisal ? "appraisal-contact" : undefined}
          tabIndex={-1}
        >
          <Icon name="person" size={24} />
          Your contact details
        </h3>
        {phone && email && <p className={styles.hint}>Email or phone is required.</p>}
        <div className={styles.contacts}>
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
            <SelectField
              label="Phone country"
              autoComplete="country"
              required
              options={phoneCountries}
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
        </div>
        {(draft.email.trim() || draft.phone.trim()) && (
          <details className={styles.labels}>
            <summary>
              Contact labels <Icon name="chevron" size={16} />
            </summary>
            <div className={styles.pair}>
              {email && draft.email.trim() && (
                <TextField
                  label="Email label (optional)"
                  value={draft.emailLabel}
                  onChange={(value) => update("emailLabel", value)}
                />
              )}
              {phone && draft.phone.trim() && (
                <TextField
                  label="Phone label (optional)"
                  value={draft.phoneLabel}
                  onChange={(value) => update("phoneLabel", value)}
                />
              )}
            </div>
          </details>
        )}
        {appraisal && limits.messageMaxCharacters > 0 && (
          <Textarea
            label="Message (optional)"
            maxLength={limits.messageMaxCharacters}
            error={errors.message ?? ""}
            value={draft.message}
            onChange={(value) => update("message", value)}
          />
        )}
      </div>
      <div className={appraisal ? styles.group : styles.consent}>
        <h3
          className={styles.heading}
          id={appraisal ? "appraisal-consent" : undefined}
          tabIndex={-1}
        >
          <Icon name="shield" size={24} />
          Privacy and consent
        </h3>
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
      </div>
    </fieldset>
  );
};

export default IntakeFields;
