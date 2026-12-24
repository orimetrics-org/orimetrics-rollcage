import React from "react";

import { fieldDescription } from "@shared/ui/Field/description";

import Field from "@shared/ui/Field/Field";
import styles from "@shared/ui/Field/Field.module.css";

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  id?: string;
  name?: string;
  type?: "text" | "email" | "tel" | "search";
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  hint?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  maxLength?: number;
}

const TextField: React.FC<TextFieldProps> = (props) => {
  const {
    label,
    value,
    onChange,
    id,
    name,
    type = "text",
    autoComplete,
    inputMode,
    hint = "",
    error = "",
    required = false,
    disabled = false,
    maxLength,
  } = props;
  const generatedId = React.useId();
  const controlId = id ?? generatedId;

  return (
    <Field id={controlId} label={label} hint={hint} error={error} required={required}>
      <input
        className={styles.control}
        id={controlId}
        name={name}
        type={type}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        autoComplete={autoComplete}
        inputMode={inputMode}
        required={required}
        disabled={disabled}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={fieldDescription(controlId, hint, error)}
      />
    </Field>
  );
};

export default TextField;
