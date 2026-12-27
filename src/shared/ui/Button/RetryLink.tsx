import React from "react";
import { Link, useLocation, useNavigation } from "react-router";
import { useHydrated } from "@shared/hooks/useHydrated";
import styles from "@shared/ui/Button/Button.module.css";

interface RetryLinkProps {
  retryAfterSeconds: number;
}

const RetryLink: React.FC<RetryLinkProps> = ({ retryAfterSeconds }) => {
  const { key, pathname, search, state } = useLocation();
  const hydrated = useHydrated();
  const navigation = useNavigation();
  const [remaining, setRemaining] = React.useState(retryAfterSeconds);
  React.useEffect(() => {
    const deadline = Date.now() + retryAfterSeconds * 1000;
    let timer: number;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(seconds);
      if (seconds) {
        timer = window.setTimeout(tick, 1000);
      }
    };
    tick();
    return () => window.clearTimeout(timer);
  }, [key, retryAfterSeconds]);

  const pending =
    navigation.location?.pathname === pathname && navigation.location.search === search;
  const disabled = pending || (hydrated && remaining > 0);
  const label = remaining ? `Try again in ${remaining}s` : "Try again";
  return (
    <Link
      className={styles.button}
      to={{ search }}
      state={state}
      replace
      preventScrollReset
      aria-busy={pending || undefined}
      aria-disabled={disabled || undefined}
      onClick={(event) => {
        if (disabled) {
          event.preventDefault();
        }
      }}
    >
      {pending ? "Loading…" : label}
    </Link>
  );
};

export default RetryLink;
