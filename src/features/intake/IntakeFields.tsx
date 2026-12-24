import React from "react";

import { photoPolicy } from "@features/intake/photos/selection";
import type { Destination } from "@features/intake/eligibility";
import type { Draft, Errors } from "@features/intake/submission";

import PhotoPicker from "@features/intake/photos/PhotoPicker";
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
  const policy = appraisal && photoPolicy(destination.form.photos);
  const { limits, privacyNotice } = destination.form;
  const email = limits.maxEmails > 0;
  const phone = limits.maxPhones > 0;
  const local = draft.phone.trim() && !draft.phone.trim().startsWith("+");
  return (
    <fieldset disabled={pending} className={styles.fields}>
      {appraisal && (
        <>
          <div className={styles.pair}>
            <TextField
              label="Make"
              required
              value={draft.brand}
              maxLength={2000}
              error={errors.brand ?? ""}
              onChange={(value) => update("brand", value)}
            />
            <TextField
              label="Model"
              required
              value={draft.model}
              maxLength={2000}
              error={errors.model ?? ""}
              onChange={(value) => update("model", value)}
            />
            <TextField
              label="Model year"
              inputMode="numeric"
              required
              value={draft.year}
              maxLength={5}
              error={errors.year ?? ""}
              onChange={(value) => update("year", value)}
            />
            <TextField
              label="Vehicle city"
              required
              value={draft.city}
              maxLength={2000}
              error={errors.city ?? ""}
              onChange={(value) => update("city", value)}
            />
          </div>
          <Textarea
            label="Vehicle condition"
            required
            value={draft.condition}
            maxLength={2000}
            hint="Describe wear, damage or any recent repairs."
            error={errors.condition ?? ""}
            onChange={(value) => update("condition", value)}
          />
          {policy && (
            <PhotoPicker
              policy={policy}
              selection={draft.photos}
              onChange={(value) => update("photos", value)}
            />
          )}
          {!policy && draft.photos.notice && <output>{draft.photos.notice}</output>}
          <h3>Your contact details</h3>
        </>
      )}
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

export default IntakeFields;
