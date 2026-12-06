"use client";

import { useLocalStorage } from "@/hooks/useLocalStorage";

/** Réglages d'écoute, propres à l'appareil (pas besoin de les synchroniser). */
export type SpeechRate = 0.85 | 1 | 1.15;

export interface Prefs {
  rate: SpeechRate;
  /** « Mode jour J » : une seule écoute, comme au vrai test. */
  singlePlay: boolean;
  /** Afficher le script pendant l'écoute (mode aide). */
  showScript: boolean;
}

const DEFAULT_PREFS: Prefs = { rate: 1, singlePlay: false, showScript: false };

function normalizePrefs(raw: unknown): Prefs {
  const r = (raw ?? {}) as Partial<Prefs>;
  return {
    rate: r.rate === 0.85 || r.rate === 1.15 ? r.rate : 1,
    singlePlay: r.singlePlay === true,
    showScript: r.showScript === true,
  };
}

export function usePrefs() {
  return useLocalStorage<Prefs>("teckel-toeic:prefs:v1", DEFAULT_PREFS, normalizePrefs);
}
