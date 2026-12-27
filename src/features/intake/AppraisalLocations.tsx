import React from "react";

import type { OrganizationProfile, PublicDealership } from "@orimetrics/sdk";
import { Link } from "react-router";
import { useHydrated } from "@shared/hooks/useHydrated";

import LoadIntake from "@features/intake/LoadIntake";
import ContactLinks from "@shared/ui/ContactLinks/ContactLinks";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/intake/Locations.module.css";

type Contact = Pick<
  OrganizationProfile["contact"],
  "address" | "publicPhone" | "publicEmail" | "whatsappNumber" | "whatsappMessage"
>;

interface AppraisalLocationsProps {
  onSelectionChange: ((slug: string | null) => void) | null;
  company: OrganizationProfile["company"];
  contact: Contact;
  locations: (Pick<PublicDealership, "name" | "slug" | "city"> & { contact: Contact })[];
  origin: string | null;
  next: number | null;
  previous: number | null;
  offset: number;
  total: number;
}

const hasContact = (contact: Contact) =>
  Boolean(contact.publicPhone || contact.publicEmail || contact.whatsappNumber);

const AppraisalLocations: React.FC<AppraisalLocationsProps> = ({
  onSelectionChange,
  company,
  contact,
  locations,
  origin,
  next,
  previous,
  offset,
  total,
}) => {
  const hydrated = useHydrated();
  const [selection, select] = React.useState<string>();
  const [locked, setLocked] = React.useState(false);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const enabled = hydrated && origin === window.location.origin;
  const selected = enabled && locations.find((item) => item.slug === selection);
  React.useEffect(() => {
    onSelectionChange?.(selected ? selected.slug : null);
    return () => onSelectionChange?.(null);
  }, [onSelectionChange, selected]);
  const choosing = enabled && locations.length > 0;
  const single = total === 1 && locations.length === 1;
  let title = "Dealership locations";
  if (choosing) {
    title = single ? "Appraisal location" : "Choose a dealership";
  }
  const paginated = previous !== null || next !== null;

  return (
    <section className={styles.section} aria-labelledby="locations-title">
      <div className={selected ? styles.selected : styles.directory}>
        <div className={styles.side}>
          <div className={styles.locations}>
            <div className={styles.heading}>
              <h2 id="locations-title" tabIndex={-1} ref={heading}>
                {selected ? "Your dealership" : title}
              </h2>
              {!selected && paginated && locations.length > 0 && (
                <p>
                  {offset + 1}–{offset + locations.length} of {total} locations
                </p>
              )}
            </div>
            {!locations.length && (
              <p className={styles.unavailable}>
                No locations are available for appraisals right now.
              </p>
            )}
            {!enabled && locations.length > 0 && (
              <p className={styles.direct}>For an appraisal, contact a dealership directly.</p>
            )}
            <div className={styles.grid}>
              {(selected ? [selected] : locations).map((location) => (
                <article key={location.slug} className={styles.card}>
                  <div className={styles.identity}>
                    <div>
                      {location.city && (
                        <p className={styles.city}>
                          <Icon name="location" size={16} />
                          {location.city}
                        </p>
                      )}
                      <h3>{location.name}</h3>
                    </div>
                    {choosing && !selected && (
                      <button
                        type="button"
                        className={styles.choose}
                        aria-label={(single ? "Start appraisal with " : "Choose ") + location.name}
                        onClick={() => {
                          select(location.slug);
                          heading.current?.focus();
                        }}
                      >
                        {locations.length === 1 && (
                          <span>{single ? "Start appraisal" : "Choose"}</span>
                        )}
                        <Icon name="arrow" size={22} />
                      </button>
                    )}
                  </div>
                  {location.contact.address && (
                    <p className={styles.address}>{location.contact.address}</p>
                  )}
                  {hasContact(location.contact) && (
                    <div className={styles.contacts}>
                      <ContactLinks
                        icons
                        phone={location.contact.publicPhone}
                        email={location.contact.publicEmail}
                        whatsapp={location.contact.whatsappNumber}
                        whatsappMessage={location.contact.whatsappMessage}
                      />
                    </div>
                  )}
                  {selected && !locked && (
                    <div className={styles.change}>
                      <button
                        type="button"
                        onClick={() => {
                          select(undefined);
                          heading.current?.focus();
                        }}
                      >
                        {single ? "Close appraisal" : "Change location"}
                        <Icon name={single ? "close" : "arrow"} size={18} />
                      </button>
                      <small>
                        {single
                          ? "Closing clears this form."
                          : "Changing locations clears this form."}
                      </small>
                    </div>
                  )}
                </article>
              ))}
            </div>
            {!selected && paginated && (
              <nav className={styles.links} aria-label="Dealership pages">
                {previous !== null && (
                  <Link rel="prev" to={previous ? "/sell?offset=" + previous : "/sell"}>
                    <Icon name="arrow" />
                    Previous locations
                  </Link>
                )}
                {next !== null && (
                  <Link rel="next" to={"/sell?offset=" + next}>
                    More locations
                    <Icon name="arrow" />
                  </Link>
                )}
              </nav>
            )}
          </div>
          {selected && !locked && (
            <nav aria-label="Appraisal sections" className={styles.sections}>
              <a href="#appraisal-vehicle">
                <Icon name="car" />
                Vehicle
              </a>
              <a href="#appraisal-photos">
                <Icon name="camera" />
                Photos
              </a>
              <a href="#appraisal-contact">
                <Icon name="person" />
                Contact
              </a>
              <a href="#appraisal-consent">
                <Icon name="shield" />
                Consent
              </a>
            </nav>
          )}
        </div>
        {selected && origin && (
          <div className={styles.intake}>
            <LoadIntake
              key={selected.slug}
              kind="appraisal"
              organization={company.slug}
              origin={origin}
              slug={selected.slug}
              onLockChange={setLocked}
            />
          </div>
        )}
      </div>
      {(hasContact(contact) || contact.address) && (
        <div className={styles.company}>
          <div>
            <strong>Contact {company.name}</strong>
            {contact.address && <p>{contact.address}</p>}
          </div>
          <div className={styles.contacts}>
            <ContactLinks
              icons
              phone={contact.publicPhone}
              email={contact.publicEmail}
              whatsapp={contact.whatsappNumber}
              whatsappMessage={contact.whatsappMessage}
            />
          </div>
        </div>
      )}
    </section>
  );
};

export default AppraisalLocations;
