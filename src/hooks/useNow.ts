"use client";

import { useSyncExternalStore } from "react";

/**
 * Horloge partagée, rafraîchie toutes les 30 s, lue uniquement côté navigateur
 * (0 pendant le rendu serveur). Sert aux jauges qui baissent avec le temps.
 */
let now = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (!timer) {
    timer = setInterval(() => {
      now = Date.now();
      for (const l of listeners) l();
    }, 30_000);
  }
  return () => {
    listeners.delete(cb);
    if (!listeners.size && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

function getSnapshot() {
  if (!now) now = Date.now();
  return now;
}

/** Force une relecture immédiate (après avoir nourri le teckel, par exemple). */
export function tickNow() {
  now = Date.now();
  for (const l of listeners) l();
}

export function useNow(): number {
  return useSyncExternalStore(subscribe, getSnapshot, () => 0);
}
