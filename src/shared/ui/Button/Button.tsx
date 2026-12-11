import React from "react";

import styles from "@shared/ui/Button/Button.module.css";

interface ButtonProps {
  children: React.ReactNode;
  type?: "button" | "submit" | "reset";
  variant?: "primary" | "secondary";
  disabled?: boolean;
  pending?: boolean;
  pendingLabel?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}

const Button: React.FC<ButtonProps> = (props) => {
  const {
    children,
    type = "button",
    variant = "primary",
    disabled = false,
    pending = false,
    pendingLabel = "Please wait…",
    onClick,
  } = props;

  return (
    <button
      className={styles.button}
      type={type}
      data-variant={variant}
      disabled={disabled || pending}
      aria-busy={pending}
      onClick={onClick}
    >
      {pending ? pendingLabel : children}
    </button>
  );
};

export default Button;
