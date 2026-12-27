import React from "react";
import Icon from "@shared/ui/Icon/Icon";
import WhatsAppLink from "@shared/ui/ContactLinks/WhatsAppLink";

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
    {whatsapp && (
      <WhatsAppLink number={whatsapp} message={whatsappMessage ?? null}>
        {icons && <Icon name="WhatsApp" size={18} />} WhatsApp
      </WhatsAppLink>
    )}
  </>
);

export default ContactLinks;
