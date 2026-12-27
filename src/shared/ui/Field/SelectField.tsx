import React from "react";

import { useHydrated } from "@shared/hooks/useHydrated";
import { fieldDescription } from "@shared/ui/Field/description";

import Field from "@shared/ui/Field/Field";
import styles from "@shared/ui/Field/Field.module.css";

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  name?: string;
  autoComplete?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}

const SelectField: React.FC<SelectFieldProps> = (props) => {
  const {
    label,
    value,
    onChange,
    options,
    name,
    autoComplete,
    hint = "",
    error = "",
    required = false,
    disabled = false,
  } = props;
  const id = React.useId();
  const hydrated = useHydrated();

  return (
    <Field id={id} label={label} hint={hint} error={error} required={required}>
      <select
        className={styles.control}
        id={id}
        name={name}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        required={required}
        disabled={disabled || !hydrated}
        aria-invalid={Boolean(error)}
        aria-describedby={fieldDescription(id, hint, error)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
};

export default SelectField;
