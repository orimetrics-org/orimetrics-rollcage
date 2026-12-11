import React from "react";

import { fieldDescription } from "@shared/ui/Field/description";

import Field from "@shared/ui/Field/Field";
import styles from "@shared/ui/Field/Field.module.css";

interface TextareaProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  name?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  maxLength?: number;
}

const Textarea: React.FC<TextareaProps> = (props) => {
  const {
    label,
    value,
    onChange,
    name,
    hint = "",
    error = "",
    required = false,
    disabled = false,
    maxLength,
  } = props;
  const id = React.useId();

  return (
    <Field id={id} label={label} hint={hint} error={error} required={required}>
      <textarea
        className={styles.control}
        id={id}
        name={name}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        required={required}
        disabled={disabled}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={fieldDescription(id, hint, error)}
      />
    </Field>
  );
};

export default Textarea;
