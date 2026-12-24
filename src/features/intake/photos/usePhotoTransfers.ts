import React from "react";

import type { PhotoSession, Slot } from "@features/intake/photos/transfers";
import {
  deadline,
  expire,
  failedPhase,
  initialSlots,
  reconcile,
  transfer,
} from "@features/intake/photos/transfers";
import { useCooldown } from "@features/intake/useCooldown";

export const usePhotoTransfers = (session: PhotoSession) => {
  const [slots, setSlots] = React.useState(() => initialSlots(session));
  const [refreshToken, setRefreshToken] = React.useState("");
  const [error, setError] = React.useState("");
  const [waiting, wait] = useCooldown();
  const active = slots.find(({ phase }) => phase === "ready" || phase === "confirm");
  const busy = Boolean(active || refreshToken || waiting);

  // One operation at a time. A failed file leaves the queue until an explicit retry.
  React.useEffect(() => {
    if (waiting || !active) {
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    const run = async () => {
      if (signal.aborted) {
        return;
      }
      let phase: Slot["phase"];
      try {
        phase = await transfer(session, active, signal);
      } catch (failure) {
        if (signal.aborted) {
          return;
        }
        wait(failure);
        phase = failedPhase(active, failure);
      }
      if (!signal.aborted) {
        setSlots((current) => current.map((slot) => (slot === active ? { ...slot, phase } : slot)));
      }
    };
    queueMicrotask(() => void run());
    return () => controller.abort();
  }, [active, session, wait, waiting]);

  React.useEffect(() => {
    if (!refreshToken) {
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    const refresh = async () => {
      try {
        const receipt = await session.replay(refreshToken, signal);
        if (!signal.aborted) {
          const next = reconcile(session, slots, receipt);
          if (next) {
            setSlots(next);
          } else {
            setError("The photo details didn’t match. Contact the dealership with your reference.");
          }
        }
      } catch (failure) {
        if (!signal.aborted) {
          wait(failure);
          setError("We couldn’t refresh photo instructions. Try again or contact the dealership.");
        }
      } finally {
        if (!signal.aborted) {
          setRefreshToken("");
        }
      }
    };
    void refresh();
    return () => controller.abort();
  }, [refreshToken, session, slots, wait]);

  React.useEffect(() => {
    if (active || refreshToken) {
      return;
    }
    const next = Math.min(...slots.map(deadline));
    if (!Number.isFinite(next)) {
      return;
    }
    const timer = window.setTimeout(
      () => setSlots((current) => current.map(expire)),
      Math.min(2_147_483_647, Math.max(0, next - Date.now())),
    );
    return () => window.clearTimeout(timer);
  }, [active, refreshToken, slots]);

  const retry = (target: Slot, phase: "ready" | "confirm") => {
    if (!busy) {
      setSlots((current) => current.map((slot) => (slot === target ? { ...slot, phase } : slot)));
    }
  };
  const refresh = (token: string) => {
    if (!busy && token) {
      setError("");
      setRefreshToken(token);
    }
  };
  return { slots, active, busy, waiting, refreshing: Boolean(refreshToken), error, refresh, retry };
};
