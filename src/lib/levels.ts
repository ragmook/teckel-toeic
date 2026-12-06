import type { Level } from "./types";

/**
 * Algorithme d'adaptation demandé :
 *  < 550        → Apprentie Fighter (Fondations)
 *  550 – 785    → Challenger (Objectif 785+)
 *  > 785        → Championne (Objectif 900+)
 */
export function levelFromScore(total: number): Level {
  if (total < 550) return "foundation";
  if (total <= 785) return "challenger";
  return "champion";
}

export const LEVEL_ORDER: Level[] = ["foundation", "challenger", "champion"];

export function levelDistance(a: Level, b: Level): number {
  return Math.abs(LEVEL_ORDER.indexOf(a) - LEVEL_ORDER.indexOf(b));
}

/**
 * Objectifs proposés. Les correspondances CECRL viennent de la grille ETS :
 * B1 = 550, B2 = 785 (Listening 400 + Reading 385), C1 = 945 (490 + 455).
 */
export const TARGET_OPTIONS: { value: number; note: string }[] = [
  { value: 700, note: "Un bon cap intermédiaire" },
  { value: 785, note: "Niveau B2 — le seuil demandé par beaucoup d'écoles" },
  { value: 850, note: "Un très beau CV" },
  { value: 900, note: "Le club des 900" },
  { value: 945, note: "Niveau C1" },
];

export function defaultTarget(total: number | null): number {
  if (total === null || total < 785) return 785;
  if (total < 900) return 900;
  return 945;
}

export const SELF_ESTIMATES: { level: Level; label: string; detail: string }[] = [
  {
    level: "foundation",
    label: "Je reprends les bases",
    detail: "Les phrases simples, ça va ; les e-mails pro, c'est plus dur.",
  },
  {
    level: "challenger",
    label: "Je me débrouille",
    detail: "Je comprends l'essentiel mais les pièges me piègent.",
  },
  {
    level: "champion",
    label: "Je suis à l'aise",
    detail: "Je vise les détails fins et le score 900+.",
  },
];

/** Validation d'un score TOEIC (multiples de 5). */
export function validateScore(value: number, max: number, min: number): string | null {
  if (!Number.isFinite(value)) return "Entre un nombre.";
  if (value < min || value > max) return `Le score doit être entre ${min} et ${max}.`;
  if (value % 5 !== 0) return "Les scores TOEIC sont toujours des multiples de 5.";
  return null;
}
