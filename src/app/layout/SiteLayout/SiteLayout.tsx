import React from "react";

import { Link, NavLink, useLocation, useNavigation } from "react-router";

import { SITE } from "@app/config/site";

import styles from "@app/layout/SiteLayout/SiteLayout.module.css";

interface SiteLayoutProps {
  children: React.ReactNode;
}

const SiteLayout: React.FC<SiteLayoutProps> = (props) => {
  const { children } = props;
  const location = useLocation();
  const navigation = useNavigation();
  const mainRef = React.useRef<HTMLElement>(null);
  const previousPath = React.useRef(location.pathname);
  const isNavigating = navigation.state !== "idle";

  React.useEffect(() => {
    if (previousPath.current !== location.pathname) {
      mainRef.current?.focus({ preventScroll: true });
      previousPath.current = location.pathname;
    }
  }, [location.pathname]);

  return (
    <div className={styles.site}>
      <a className={styles.skipLink} href="#main-content">
        Skip to content
      </a>
      <header className={styles.header}>
        <Link className={styles.brand} to="/" aria-label={`${SITE.name} home`}>
          {SITE.name}
        </Link>
        <nav aria-label="Main navigation" className={styles.navigation}>
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/vehicles">Vehicles</NavLink>
        </nav>
      </header>
      <output className={styles.navigationStatus} aria-live="polite">
        {isNavigating ? "Loading page…" : ""}
      </output>
      <main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        className={styles.main}
        aria-busy={isNavigating}
      >
        {children}
      </main>
      <footer className={styles.footer}>
        <span>{SITE.name}</span>
        <Link to="/">Back to home</Link>
      </footer>
    </div>
  );
};

export default SiteLayout;
