import React from "react";

import type { Draft, Errors } from "@features/intake/submission";
import type { PhotoPolicy } from "@features/intake/photos/selection";
import PhotoPicker from "@features/intake/photos/PhotoPicker";
import Field from "@shared/ui/Field/Field";
import Textarea from "@shared/ui/Field/Textarea";
import TextField from "@shared/ui/Field/TextField";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/intake/Intake.module.css";

interface AppraisalFieldsProps {
  draft: Draft;
  errors: Errors;
  policy: PhotoPolicy | null;
  update: <K extends keyof Draft>(field: K, value: Draft[K]) => void;
}

const AppraisalFields: React.FC<AppraisalFieldsProps> = ({ draft, errors, policy, update }) => {
  const readingId = React.useId();
  const mileageError = errors.odometerValue ?? errors.odometerUnit;
  return (
    <>
      <div className={styles.group}>
        <h3 id="appraisal-vehicle" className={styles.heading} tabIndex={-1}>
          <Icon name="car" size={26} />
          Your vehicle
        </h3>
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
          <Field id={readingId} label="Mileage (optional)" error={mileageError ?? ""}>
            <div className={styles.mileage}>
              <input
                id={readingId}
                type="text"
                inputMode="numeric"
                value={draft.odometerValue}
                aria-invalid={Boolean(errors.odometerValue)}
                aria-describedby={mileageError ? readingId + "-error" : undefined}
                onChange={(event) => update("odometerValue", event.currentTarget.value)}
              />
              <select
                aria-label="Mileage unit"
                value={draft.odometerUnit}
                aria-invalid={Boolean(errors.odometerUnit)}
                onChange={(event) => update("odometerUnit", event.currentTarget.value)}
              >
                <option value="km">km</option>
                <option value="mi">mi</option>
              </select>
            </div>
          </Field>
          <TextField
            label="Expected price (USD, optional)"
            inputMode="decimal"
            value={draft.expectedPriceUsd}
            error={errors.expectedPriceUsd ?? ""}
            onChange={(value) => update("expectedPriceUsd", value)}
          />
          <TextField
            label="VIN (optional)"
            autoComplete="off"
            maxLength={100}
            value={draft.vin}
            error={errors.vin ?? ""}
            onChange={(value) => update("vin", value)}
          />
          <TextField
            label="License plate (optional)"
            autoComplete="off"
            maxLength={100}
            value={draft.licensePlate}
            error={errors.licensePlate ?? ""}
            onChange={(value) => update("licensePlate", value)}
          />
        </div>
        <Textarea
          label="Vehicle condition"
          required
          value={draft.condition}
          maxLength={2000}
          hint="Wear, damage or recent repairs"
          error={errors.condition ?? ""}
          onChange={(value) => update("condition", value)}
        />
      </div>
      {(policy || draft.photos.notice) && (
        <div className={styles.group}>
          {draft.photos.notice && (
            <output id="appraisal-photo-update" tabIndex={-1} className={styles.photoUpdate}>
              <Icon name="camera" size={22} /> {draft.photos.notice}
            </output>
          )}
          {policy && (
            <PhotoPicker
              policy={policy}
              selection={draft.photos}
              onChange={(value) => update("photos", value)}
            />
          )}
        </div>
      )}
    </>
  );
};
export default AppraisalFields;
