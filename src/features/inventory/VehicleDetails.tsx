import React from "react";
import { Link } from "react-router";
import type { PublicContact, VehicleListing } from "@orimetrics/sdk";
import type { VehicleSpecification } from "@features/inventory/VehicleCard/VehicleCard";
import VehicleGallery, {
  type VehiclePhoto,
} from "@features/inventory/VehicleGallery/VehicleGallery";
import ContactLinks from "@shared/ui/ContactLinks/ContactLinks";
import WhatsAppLink from "@shared/ui/ContactLinks/WhatsAppLink";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@features/inventory/VehicleDetails.module.css";

interface VehicleDetailsProps {
  title: string;
  subtitle: string;
  status: string;
  publishedAt?: string;
  price: string | null;
  description: string;
  specifications: readonly VehicleSpecification[];
  images: readonly VehiclePhoto[];
  dealership?: Pick<
    VehicleListing["dealership"],
    "name" | "city" | "address" | "publicPhone" | "publicEmail"
  > &
    Pick<PublicContact, "whatsappNumber" | "whatsappMessage">;
  inquiry?: React.ReactNode;
  dealershipHref?: string;
  returnTo?: string;
  headingRef?: React.Ref<HTMLHeadingElement>;
}

const publicationDate = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const VehicleDetails: React.FC<VehicleDetailsProps> = ({
  title,
  subtitle,
  status,
  publishedAt,
  price,
  description,
  specifications,
  images,
  dealership,
  dealershipHref,
  inquiry,
  returnTo = "/vehicles",
  headingRef,
}) => {
  const [opened, setOpened] = React.useState(false);
  const panel = React.useRef<HTMLElement>(null);
  const showInquiry = () => {
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: "start" });
  };
  React.useEffect(() => {
    if (opened) {
      showInquiry();
    }
  }, [opened]);
  const highlights = specifications.filter((spec) => spec.icon);
  const details = specifications.filter((spec) => !spec.icon);
  const listed = publishedAt ? Date.parse(publishedAt) : NaN;
  // The branch can inherit an address in a different city. Its city is in the subtitle.
  const address = dealership?.address?.trim() || dealership?.city;
  const hasContact =
    dealership?.publicPhone || dealership?.publicEmail || dealership?.whatsappNumber;
  const specs = details.length > 0 && (
    <section className={styles.specifications}>
      <h2>Specifications</h2>
      <dl>
        {details.map(({ key, label, value }) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );

  return (
    <article className={styles.detail}>
      <div className={styles.hero}>
        <div className={styles.inner}>
          <div className={styles.context}>
            <Link to={returnTo} className={styles.back}>
              <Icon name="arrow" size={18} /> Back to vehicles
            </Link>
            {Number.isFinite(listed) && (
              <time className={styles.published} dateTime={publishedAt}>
                Listed {publicationDate.format(listed)}
              </time>
            )}
          </div>
          <div className={styles.columns}>
            <VehicleGallery images={images} status={status} />
            <div className={styles.summary}>
              <div>
                {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
                <h1 ref={headingRef} tabIndex={-1}>
                  {title}
                </h1>
                {price && <p className={styles.price}>{price}</p>}
              </div>
              {highlights.length > 0 && (
                <dl className={styles.facts}>
                  {highlights.map(({ key, label, value, unit, icon }) => (
                    <div key={key}>
                      <dt>
                        {icon && <Icon name={icon} size={21} />} {label}
                      </dt>
                      <dd>
                        <span>{value}</span>
                        {unit && " " + unit}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className={styles.action}>
                {hasContact || inquiry ? (
                  <a href="#dealership">
                    {hasContact ? "Contact dealership" : "Dealership details"} <Icon name="arrow" />
                  </a>
                ) : (
                  <ButtonLink to={returnTo}>
                    View all results <Icon name="arrow" />
                  </ButtonLink>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {(description || specs || dealership) && (
        <div className={styles.lower}>
          <div className={styles.columns}>
            <div className={styles.story}>
              {description && (
                <section>
                  <h2>Overview</h2>
                  <p>{description}</p>
                </section>
              )}
              {dealership && specs}
            </div>
            {dealership ? (
              <section className={styles.dealer} id="dealership" tabIndex={-1}>
                <h2>
                  {dealershipHref ? (
                    <Link to={dealershipHref}>
                      {dealership.name} <Icon name="arrow" size={20} />
                    </Link>
                  ) : (
                    dealership.name
                  )}
                </h2>
                {address && (
                  <p>
                    <Icon name="location" /> {address}
                  </p>
                )}
                {dealership.publicPhone && (
                  <div className={styles.contact}>
                    <Icon name="phone" />
                    <ContactLinks phone={dealership.publicPhone} email={null} />
                  </div>
                )}
                {dealership.publicEmail && (
                  <div className={styles.contact}>
                    <Icon name="mail" />
                    <ContactLinks phone={null} email={dealership.publicEmail} />
                  </div>
                )}
                {dealership.whatsappNumber && (
                  <WhatsAppLink
                    className={styles.whatsapp}
                    number={dealership.whatsappNumber}
                    message={dealership.whatsappMessage}
                  >
                    <Icon name="WhatsApp" size={22} />
                    Chat on WhatsApp
                    <Icon name="arrow" size={20} />
                  </WhatsAppLink>
                )}
                {inquiry && (
                  <button
                    className={styles.inquire}
                    type="button"
                    onClick={opened ? showInquiry : () => setOpened(true)}
                    aria-controls={opened ? "vehicle-inquiry" : undefined}
                  >
                    <Icon name="chat" size={21} />
                    {opened ? "View inquiry" : "Ask about this vehicle"}
                    <Icon name="arrow" size={20} />
                  </button>
                )}
              </section>
            ) : (
              specs
            )}
          </div>
          {opened && inquiry && (
            <section
              ref={panel}
              id="vehicle-inquiry"
              aria-label="Vehicle inquiry"
              tabIndex={-1}
              className={styles.inquiry}
            >
              {inquiry}
            </section>
          )}
        </div>
      )}
    </article>
  );
};
export default VehicleDetails;
