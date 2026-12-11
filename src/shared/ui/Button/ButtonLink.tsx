import React from "react";

import { Link } from "react-router";

import styles from "@shared/ui/Button/Button.module.css";

interface ButtonLinkProps {
  children: React.ReactNode;
  to: string;
  variant?: "primary" | "secondary";
}

const ButtonLink: React.FC<ButtonLinkProps> = (props) => {
  const { children, to, variant = "primary" } = props;

  return (
    <Link className={styles.button} data-variant={variant} to={to}>
      {children}
    </Link>
  );
};

export default ButtonLink;
