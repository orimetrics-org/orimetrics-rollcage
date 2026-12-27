import React from "react";
import styles from "@shared/ui/Brand/Brand.module.css";

interface LogoProps {
  src: string;
  wordmark?: string;
  initials?: string;
  fallback: React.ReactNode;
}

const Logo: React.FC<LogoProps> = ({ src, wordmark, initials, fallback }) => {
  const [state, setState] = React.useState<"normal" | "wide" | "failed">("normal");
  const inspect = React.useCallback((image: HTMLImageElement | null) => {
    // Server-rendered images can finish loading or fail before hydration.
    if (!image?.complete) {
      return;
    }
    if (!image.naturalWidth) {
      setState("failed");
    } else if (image.naturalWidth >= 2.75 * image.naturalHeight) {
      setState("wide");
    }
  }, []);
  if (state === "failed") {
    return fallback;
  }
  const image = (
    <img
      ref={inspect}
      className={wordmark ? styles.wordmark : styles.logo}
      data-initials={initials}
      src={src}
      referrerPolicy="no-referrer"
      alt={wordmark ?? ""}
      width={wordmark ? 180 : 48}
      height="40"
      onLoad={(event) => inspect(event.currentTarget)}
      onError={() => setState("failed")}
    />
  );
  return wordmark ? (
    image
  ) : (
    <span className={styles.tile} data-wide={state === "wide" || undefined}>
      {image}
    </span>
  );
};

interface BrandProps {
  name: string;
  logoSrc?: string | null;
  publicLogoSrc?: string | null;
  variant?: "header" | "footer";
}

const Brand: React.FC<BrandProps> = ({ name, logoSrc, publicLogoSrc, variant = "header" }) => {
  const initials = name
    .trim()
    .split(/\s+/u)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join("");
  const mark = (
    <span className={styles.mark} aria-hidden="true">
      {initials}
    </span>
  );
  const identity = (
    <>
      {publicLogoSrc && publicLogoSrc !== logoSrc ? (
        <Logo key={publicLogoSrc} src={publicLogoSrc} initials={initials} fallback={mark} />
      ) : (
        mark
      )}
      <span className={styles.name}>{name}</span>
    </>
  );
  return (
    <span className={styles.brand} data-variant={variant}>
      {logoSrc ? (
        <Logo key={logoSrc} src={logoSrc} wordmark={name} fallback={identity} />
      ) : (
        identity
      )}
    </span>
  );
};
export default Brand;
