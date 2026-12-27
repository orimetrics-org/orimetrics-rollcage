import React from "react";
import { Link } from "react-router";
import { SITE } from "@app/config/site";
import Brand from "@shared/ui/Brand/Brand";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@app/layout/SiteFooter/SiteFooter.module.css";

interface SiteFooterProps {
  siteName: string;
  publicLogoSrc: string | null;
  homeHref: string;
  vehiclesHref: string;
  sellHref: string;
}

const SiteFooter: React.FC<SiteFooterProps> = ({
  siteName,
  publicLogoSrc,
  homeHref,
  vehiclesHref,
  sellHref,
}) => (
  <footer className={styles.footer}>
    <div className={styles.inner}>
      <div className={styles.primary}>
        <div className={styles.identity}>
          <Link className={styles.brand} to={homeHref} aria-label={siteName + " home"}>
            <Brand
              name={siteName}
              logoSrc={SITE.footerLogoSrc ?? SITE.logoSrc}
              publicLogoSrc={publicLogoSrc}
              variant="footer"
            />
          </Link>
          {SITE.footer.description && <p>{SITE.footer.description}</p>}
        </div>
        <nav className={styles.links} aria-label="Footer">
          <Link to="/">
            Home <Icon name="arrow" size={24} />
          </Link>
          <Link to={vehiclesHref}>
            Our vehicles <Icon name="arrow" size={24} />
          </Link>
          <Link to={sellHref}>
            Sell your car <Icon name="arrow" size={24} />
          </Link>
          <Link to="/dealerships">
            Dealerships <Icon name="arrow" size={24} />
          </Link>
        </nav>
      </div>
      <div className={styles.bottom}>
        <p>
          ©&nbsp;{siteName} {SITE.footer.closingLine && <span>{SITE.footer.closingLine}</span>}
        </p>
        <a className={styles.top} href="#site-header">
          Back to top <Icon name="arrow" />
        </a>
      </div>
    </div>
  </footer>
);

export default SiteFooter;
