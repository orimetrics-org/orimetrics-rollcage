import React from "react";

interface ContactLinksProps {
  phone: string | null;
  email: string | null;
  whatsapp?: string | null;
}

const ContactLinks: React.FC<ContactLinksProps> = ({ phone, email, whatsapp }) => (
  <>
    {phone && /^\+?[\d ().-]+$/u.test(phone) && /\d/u.test(phone) ? (
      <a href={"tel:" + phone.replace(/[^+0-9]/gu, "")}>{phone}</a>
    ) : (
      phone
    )}
    {email && <a href={"mailto:" + encodeURIComponent(email).replace("%40", "@")}>{email}</a>}
    {whatsapp && /^\+[1-9]\d{1,14}$/u.test(whatsapp) && (
      <a href={"https://wa.me/" + whatsapp.slice(1)} rel="noreferrer">
        WhatsApp
      </a>
    )}
  </>
);

export default ContactLinks;
