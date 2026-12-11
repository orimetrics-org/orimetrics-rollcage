import React from "react";
import { Link, NavLink, useLocation, useNavigation } from "react-router";
import { SITE } from "@app/config/site";
import Brand from "@shared/ui/Brand/Brand";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@app/layout/SiteLayout/SiteLayout.module.css";

interface SiteLayoutProps {
  children: React.ReactNode;
}
const SiteLayout: React.FC<SiteLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigation = useNavigation();
  const mainRef = React.useRef<HTMLElement>(null);
  const previousPath = React.useRef(location.pathname);
  const isNavigating = navigation.state !== "idle";
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuButton = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (previousPath.current !== location.pathname) {
      mainRef.current?.focus({ preventScroll: true });
      previousPath.current = location.pathname;
    }
  }, [location.pathname]);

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
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link className={styles.brand} to="/" aria-label={SITE.name + " home"}>
            <Brand name={SITE.name} logoSrc={SITE.logoSrc} />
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
            <NavLink to="/" end onClick={() => setMenuOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/vehicles" onClick={() => setMenuOpen(false)}>
              Vehicles
            </NavLink>
            <NavLink to="/sell" onClick={() => setMenuOpen(false)}>
              Sell your car
            </NavLink>
          </nav>
          <div className={styles.headerAction}>
            <ButtonLink to="/vehicles">
              Explore vehicles <Icon name="arrow" size={18} />
            </ButtonLink>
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
        data-full-width={
          location.pathname === "/" ||
          (import.meta.env.DEV && location.pathname === "/dev/showroom")
        }
        aria-busy={isNavigating}
      >
        {children}
      </main>
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerTop}>
            <div className={styles.footerBrand}>
              <Link className={styles.brand} to="/" aria-label={SITE.name + " home"}>
                <Brand name={SITE.name} logoSrc={SITE.footerLogoSrc} />
              </Link>
              <p>
                A place to start your next journey. Our online vehicle collection is coming soon.
              </p>
            </div>
            <div className={styles.footerLinks}>
              <div>
                <strong>Explore</strong>
                <Link to="/">Home</Link>
                <Link to="/vehicles">Our vehicles</Link>
                <Link to="/sell">Sell your car</Link>
              </div>
              <div>
                <strong>Good to know</strong>
                <Link to="/#questions">Common questions</Link>
                <Link to="/">Back to home</Link>
              </div>
            </div>
          </div>
          <div className={styles.footerBottom}>
            <span>© {SITE.name}</span>
            <span>Every journey starts somewhere.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
export default SiteLayout;
