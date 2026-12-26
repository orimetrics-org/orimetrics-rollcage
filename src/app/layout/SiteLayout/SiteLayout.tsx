import React from "react";
import { Link, NavLink, useLocation, useMatches, useNavigation } from "react-router";
import type { Publication } from "@app/routing/metadata";
import { DEFAULT_NAME, SITE } from "@app/config/site";
import Brand from "@shared/ui/Brand/Brand";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@app/layout/SiteLayout/SiteLayout.module.css";

interface SiteLayoutProps {
  children: React.ReactNode;
}
const SiteLayout: React.FC<SiteLayoutProps> = ({ children }) => {
  const location = useLocation();
  const route = useMatches().at(-1);
  const current = route?.loaderData as { page?: Publication } | undefined;
  const hasVehicle = route?.id === "routes/vehicle" && Boolean(current?.page);
  const siteName = SITE.name === DEFAULT_NAME ? (current?.page?.name ?? DEFAULT_NAME) : SITE.name;
  const navigation = useNavigation();
  const isShowroom = import.meta.env.DEV && location.pathname === "/dev/showroom";
  const homeHref = isShowroom ? "/dev/showroom" : "/";
  const collectionParams = new URLSearchParams(location.search);
  const hasHero = location.pathname === "/" || (isShowroom && !collectionParams.has("vehicle"));
  collectionParams.delete("vehicle");
  const previewCollection = "/dev/showroom" + (collectionParams.size ? "?" + collectionParams : "");
  const vehiclesHref = isShowroom ? previewCollection + "#collection" : "/vehicles";
  const sellHref = isShowroom ? previewCollection + "#sell-heading" : "/sell";
  const mainRef = React.useRef<HTMLElement>(null);
  const previousPath = React.useRef(location.pathname);
  const isNavigating = navigation.state !== "idle";
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuButton = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (previousPath.current !== location.pathname) {
      const searchTarget =
        location.pathname === "/" && location.hash === "#home-search"
          ? document.getElementById("home-search")
          : null;
      (searchTarget ?? mainRef.current)?.focus({ preventScroll: true });
      previousPath.current = location.pathname;
    }
  }, [location.pathname, location.hash]);

  React.useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <div className={styles.site}>
      <a className={styles.skipLink} href="#main-content">
        Skip to content
      </a>
      <header className={styles.header} data-hero={hasHero}>
        <div className={styles.headerInner}>
          <Link className={styles.brand} to={homeHref} aria-label={siteName + " home"}>
            <Brand name={siteName} logoSrc={SITE.logoSrc} />
          </Link>
          <button
            ref={menuButton}
            type="button"
            className={styles.menuToggle}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="site-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
          <nav
            id="site-navigation"
            aria-label="Main navigation"
            className={styles.navigation}
            data-open={menuOpen}
          >
            <NavLink
              to={homeHref}
              end
              aria-current={hasHero ? "page" : false}
              onClick={() => setMenuOpen(false)}
            >
              Home
            </NavLink>
            {isShowroom ? (
              <Link
                to={vehiclesHref}
                aria-current={hasHero ? undefined : "page"}
                onClick={() => setMenuOpen(false)}
              >
                Vehicles
              </Link>
            ) : (
              <NavLink to="/vehicles" onClick={() => setMenuOpen(false)}>
                Vehicles
              </NavLink>
            )}
            {isShowroom ? (
              <Link to={sellHref} onClick={() => setMenuOpen(false)}>
                Sell your car
              </Link>
            ) : (
              <NavLink to="/sell" onClick={() => setMenuOpen(false)}>
                Sell your car
              </NavLink>
            )}
          </nav>
          <div className={styles.headerAction}>
            {hasHero ? (
              <a className={styles.searchLink} href="#home-search">
                <Icon name="search" size={18} /> Search vehicles
              </a>
            ) : (
              <ButtonLink to={vehiclesHref}>
                Explore vehicles <Icon name="arrow" size={18} />
              </ButtonLink>
            )}
          </div>
        </div>
      </header>
      <output className={styles.navigationStatus} aria-live="polite">
        {isNavigating ? "Loading page…" : ""}
      </output>
      <main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        className={styles.main}
        data-full-width={location.pathname === "/" || isShowroom || hasVehicle}
        aria-busy={isNavigating}
      >
        {children}
      </main>
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerTop}>
            <div className={styles.footerBrand}>
              <Link className={styles.brand} to={homeHref} aria-label={siteName + " home"}>
                <Brand name={siteName} logoSrc={SITE.footerLogoSrc} />
              </Link>
              <p>{SITE.footer.description}</p>
            </div>
            <div className={styles.footerLinks}>
              <Link to="/">Home</Link>
              <Link to={vehiclesHref}>Our vehicles</Link>
              <Link to={sellHref}>Sell your car</Link>
            </div>
          </div>
          <div className={styles.footerBottom}>
            <span>© {siteName}</span>
            <span>{SITE.footer.closingLine}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
export default SiteLayout;
