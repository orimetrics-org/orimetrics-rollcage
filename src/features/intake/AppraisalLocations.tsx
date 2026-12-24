import React from "react";

import type { OrganizationProfile, PublicDealership } from "@orimetrics/sdk";
import { Link } from "react-router";
import { useHydrated } from "@shared/hooks/useHydrated";

import LoadIntake from "@features/intake/LoadIntake";
import Button from "@shared/ui/Button/Button";
import ContactLinks from "@shared/ui/ContactLinks/ContactLinks";
import styles from "@features/intake/Locations.module.css";

type Contact = Pick<
  OrganizationProfile["contact"],
  "address" | "publicPhone" | "publicEmail" | "whatsappNumber"
>;

interface AppraisalLocationsProps {
  company: OrganizationProfile["company"];
  contact: Contact;
  locations: (Pick<PublicDealership, "name" | "slug" | "city"> & { contact: Contact })[];
  origin: string | null;
  next: number | null;
  previous: number | null;
}

const AppraisalLocations: React.FC<AppraisalLocationsProps> = ({
  company,
  contact,
  locations,
  origin,
  next,
  previous,
}) => {
  const hydrated = useHydrated();
  const [selection, select] = React.useState<string>();
  const [locked, setLocked] = React.useState(false);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const enabled = hydrated && origin === window.location.origin;
  const selected = enabled && locations.find((item) => item.slug === selection);
  const choosing = enabled && locations.length > 0;
  const title = choosing ? "Choose a dealership" : "Dealership locations";
  return (
    <section className={styles.section}>
      <h2 tabIndex={-1} ref={heading}>
        {selected ? "Receiving dealership" : title}
      </h2>
      {!locations.length && <p>No locations are available on this page.</p>}
      {!enabled && locations.length > 0 && <p>For an appraisal, contact a dealership directly.</p>}
      <div className={selected ? styles.selected : styles.grid}>
        {(selected ? [selected] : locations).map((location) => (
          <article key={location.slug} className={styles.card}>
            <h3>{location.name}</h3>
            {location.city && <p>{location.city}</p>}
            {location.contact.address && <p>{location.contact.address}</p>}
            <ContactLinks
              phone={location.contact.publicPhone}
              email={location.contact.publicEmail}
              whatsapp={location.contact.whatsappNumber}
            />
            {enabled && !locked && (
              <Button
                variant={selected ? "secondary" : "primary"}
                onClick={() => {
                  select(selected ? undefined : location.slug);
                  heading.current?.focus();
                }}
              >
                {selected ? "Change location" : `Choose ${location.name}`}
              </Button>
            )}
            {selected && !locked && <small>Changing locations clears this form.</small>}
          </article>
        ))}
        {selected && origin && (
          <LoadIntake
            key={selected.slug}
            kind="appraisal"
            organization={company.slug}
            origin={origin}
            slug={selected.slug}
            onLockChange={setLocked}
          />
        )}
      </div>
      {!selected && (previous !== null || next !== null) && (
        <nav className={styles.links} aria-label="Dealership pages">
          {previous !== null && (
            <Link to={previous ? "/sell?offset=" + previous : "/sell"}>Previous locations</Link>
          )}
          {next !== null && <Link to={"/sell?offset=" + next}>More locations</Link>}
        </nav>
      )}
      {(contact.publicPhone || contact.publicEmail || contact.whatsappNumber) && (
        <div className={styles.links}>
          <strong>Contact {company.name}</strong>
          <ContactLinks
            phone={contact.publicPhone}
            email={contact.publicEmail}
            whatsapp={contact.whatsappNumber}
          />
        </div>
      )}
    </section>
  );
};

export default AppraisalLocations;
