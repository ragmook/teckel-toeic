"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Accès au localStorage compatible SSR / SSG :
 * - côté serveur (et pendant l'hydratation), on renvoie la valeur initiale ;
 * - côté navigateur, on lit le localStorage et on se resynchronise entre onglets.
 * Aucune lecture de `window` pendant le rendu serveur.
 */

const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: unknown }>();

function emit() {
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = () => listener();
  if (typeof window !== "undefined") window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") window.removeEventListener("storage", onStorage);
  };
}

function readRaw(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function readValue<T>(key: string, initial: T, normalize?: (raw: unknown) => T): T {
  const raw = readRaw(key);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value: T = initial;
  if (raw !== null) {
    try {
      const parsed: unknown = JSON.parse(raw);
      value = normalize ? normalize(parsed) : (parsed as T);
    } catch {
      value = initial;
    }
  }
  cache.set(key, { raw, value });
  return value;
}

const noopSubscribe = () => () => {};

/** true uniquement côté navigateur, après l'hydratation. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/**
 * @param initial  doit être une référence stable (constante de module)
 * @param normalize optionnel : fusionne la donnée lue avec les valeurs par défaut
 */
export function useLocalStorage<T>(
  key: string,
  initial: T,
  normalize?: (raw: unknown) => T,
): [T, (update: T | ((prev: T) => T)) => void, boolean] {
  const value = useSyncExternalStore(
    subscribe,
    () => readValue(key, initial, normalize),
    () => initial,
  );
  const hydrated = useIsClient();

  const setValue = useCallback(
    (update: T | ((prev: T) => T)) => {
      if (typeof window === "undefined") return;
      const prev = readValue(key, initial, normalize);
      const next = typeof update === "function" ? (update as (p: T) => T)(prev) : update;
      try {
        const raw = JSON.stringify(next);
        window.localStorage.setItem(key, raw);
        cache.set(key, { raw, value: next });
      } catch {
        // Stockage plein ou navigation privée : on garde au moins la valeur en mémoire
        cache.set(key, { raw: readRaw(key), value: next });
      }
      emit();
    },
    [key, initial, normalize],
  );

  return [value, setValue, hydrated];
}

/** Date du jour (AAAA-MM-JJ) lue uniquement côté navigateur. */
export function useToday(): string {
  return useSyncExternalStore(
    noopSubscribe,
    () => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    },
    () => "",
  );
}
