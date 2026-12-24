import React from "react";

import { OrimetricsError } from "@orimetrics/sdk";

export const useCooldown = () => {
  const [until, setUntil] = React.useState(0);
  React.useEffect(() => {
    if (!until) {
      return;
    }
    let timer: number;
    const resume = () => {
      const remaining = until - Date.now();
      if (remaining <= 0) {
        setUntil(0);
      } else {
        timer = window.setTimeout(resume, Math.min(remaining, 2_147_483_647));
      }
    };
    resume();
    return () => window.clearTimeout(timer);
  }, [until]);

  const wait = React.useCallback((error: unknown) => {
    if (error instanceof OrimetricsError) {
      const delay = error.retryAfterMs ?? (error.status === 429 ? 30_000 : 0);
      if (delay) {
        setUntil(Date.now() + delay);
      }
    }
  }, []);
  return [until > 0, wait] as const;
};
