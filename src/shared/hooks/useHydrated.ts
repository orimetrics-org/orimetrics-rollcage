import React from "react";

const subscribe = (): (() => void) => () => {};
const clientSnapshot = (): boolean => true;
const serverSnapshot = (): boolean => false;

// Client-only controls must not accept changes before their handlers are attached.
export const useHydrated = (): boolean =>
  React.useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
