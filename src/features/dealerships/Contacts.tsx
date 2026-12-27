import React from "react";

import type { Business } from "@features/dealerships/details";
import { directions, hasDetails, hasDirectContact } from "@features/dealerships/details";
import Identity from "@features/dealerships/Identity";
import ContactLinks from "@shared/ui/ContactLinks/ContactLinks";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/dealerships/Dealerships.module.css";

interface ContactsProps {
  business: Business;
  city?: string | null;
  company?: boolean;
}

export const Direct: React.FC<ContactsProps> = ({ business }) => (
  <div className={styles.direct}>
    <ContactLinks
      icons
      phone={business.publicPhone}
      email={business.publicEmail}
      whatsapp={business.whatsappNumber}
      whatsappMessage={business.whatsappMessage}
    />
  </div>
);

const Contacts: React.FC<ContactsProps> = ({ business, city, company = false }) => {
  const { name, address, social } = business;
  if (!hasDetails(business) && !business.logo) {
    return null;
  }
  return (
    <section
      className={styles.panel}
      data-company={company}
      aria-label={name + " contact information"}
    >
      {company && (
        <div className={styles.identity}>
          <Identity business={business} />
          <div>
            {hasDetails(business) && <p className={styles.eyebrow}>General inquiries</p>}
            <h2>{name}</h2>
          </div>
        </div>
      )}
      {address && (
        <div>
          <h2>Visit us</h2>
          <p>{address}</p>
          <a className={styles.directions} href={directions(address, city)} rel="noreferrer">
            Get directions <Icon name="arrow" size={18} />
          </a>
        </div>
      )}
      {hasDirectContact(business) && (
        <div>
          <h2>Contact us</h2>
          <Direct business={business} />
        </div>
      )}
      {social.length > 0 && (
        <div>
          <h2>Follow us</h2>
          <div className={styles.social}>
            {social.map(({ label, href }) => (
              <a key={label} href={href} aria-label={label} title={label} rel="noreferrer">
                <Icon name={label} size={21} />
              </a>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default Contacts;
