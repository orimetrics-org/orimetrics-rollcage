import React from "react";

interface WhatsAppLinkProps {
  number: string;
  message: string | null;
  className?: string | undefined;
  children: React.ReactNode;
}

const WhatsAppLink: React.FC<WhatsAppLinkProps> = ({ number, message, className, children }) => {
  if (!/^\+[1-9]\d{1,14}$/u.test(number)) {
    return null;
  }
  const query = message ? "?text=" + encodeURIComponent(message) : "";
  return (
    <a
      className={className}
      href={"https://wa.me/" + number.slice(1) + query}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
};

export default WhatsAppLink;
