import React from "react";
import Icon from "@shared/ui/Icon/Icon";

interface ContactLinksProps {
  phone: string | null;
  email: string | null;
  whatsapp?: string | null;
  whatsappMessage?: string | null;
  icons?: boolean;
}

const ContactLinks: React.FC<ContactLinksProps> = ({
  phone,
  email,
  whatsapp,
  whatsappMessage,
  icons,
}) => (
  <>
    {phone && /^\+?[\d ().-]+$/u.test(phone) && /\d/u.test(phone) ? (
      <a href={"tel:" + phone.replace(/[^+0-9]/gu, "")}>
        {icons && <Icon name="phone" size={17} />}
        {phone}
      </a>
    ) : (
      phone
    )}
    {email && (
      <a href={"mailto:" + encodeURIComponent(email).replace("%40", "@")}>
        {icons && <Icon name="mail" size={17} />}
        {email}
      </a>
    )}
    {whatsapp && /^\+[1-9]\d{1,14}$/u.test(whatsapp) && (
      <a
        href={
          "https://wa.me/" +
          whatsapp.slice(1) +
          (whatsappMessage ? "?text=" + encodeURIComponent(whatsappMessage) : "")
        }
        rel="noreferrer"
      >
        {icons && <Icon name="chat" size={17} />} WhatsApp
      </a>
    )}
  </>
);

export default ContactLinks;
