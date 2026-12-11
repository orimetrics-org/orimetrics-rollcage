import React from "react";

import styles from "@shared/ui/Field/Field.module.css";

interface CheckboxProps {
  label: React.ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
}

const Checkbox: React.FC<CheckboxProps> = (props) => {
  const { label, checked, onChange, name, required = false, disabled = false, error = "" } = props;
  const id = React.useId();

  return (
    <div className={styles.field}>
      <label className={styles.choice} htmlFor={id}>
        <input
          id={id}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.currentTarget.checked)}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <span>{label}</span>
      </label>
      {error && (
        <p className={styles.error} id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
};

export default Checkbox;
