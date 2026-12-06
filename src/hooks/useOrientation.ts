"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(orientation: portrait) and (max-width: 900px)";

/** Vrai sur un téléphone tenu à la verticale : la scène change de disposition. */
export function usePortrait(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(QUERY);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
