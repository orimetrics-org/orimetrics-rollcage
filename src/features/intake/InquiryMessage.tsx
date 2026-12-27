import React from "react";

import Icon from "@shared/ui/Icon/Icon";
import Textarea from "@shared/ui/Field/Textarea";
import styles from "@features/intake/InquiryMessage.module.css";

interface InquiryMessageProps {
  limit: number;
  value: string;
  error: string;
  onChange: (value: string) => void;
}

const questions = [
  { label: "Availability", text: "Is this vehicle still available?", icon: "calendar" },
  { label: "Test drive", text: "When could I take it for a test drive?", icon: "gauge" },
  { label: "Financing", text: "What financing options are available?", icon: "chat" },
] as const;

const InquiryMessage: React.FC<InquiryMessageProps> = ({ limit, value, error, onChange }) => {
  const options = questions.filter(({ text }) => text.length <= limit);
  const lines = value.split("\n");

  return (
    <div className={styles.message}>
      {options.length > 0 && (
        <fieldset aria-label="Questions to include" className={styles.questions}>
          {options.map(({ label, text, icon }) => {
            // Only an intact question on its own line can be removed with the shortcut.
            const index = lines.indexOf(text);
            const selected = index !== -1;
            const separator = value && !value.endsWith("\n") ? "\n" : "";
            const next = selected
              ? lines.filter((_, position) => position !== index).join("\n")
              : value + separator + text;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={selected}
                disabled={!selected && next.length > limit}
                onClick={() => onChange(next)}
              >
                <Icon name={selected ? "check" : icon} size={18} /> {label}
              </button>
            );
          })}
        </fieldset>
      )}
      <div className={styles.input}>
        <Textarea
          label="Message (optional)"
          maxLength={limit}
          value={value}
          onChange={onChange}
          error={error}
        />
        <span className={styles.count}>
          {value.length} / {limit}
        </span>
      </div>
    </div>
  );
};

export default InquiryMessage;
