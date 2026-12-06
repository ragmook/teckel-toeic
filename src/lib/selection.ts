import { PART_INFO, TOEIC_EXERCISES } from "@/data/toeicQuestions";
import { LEVEL_CENTER, type Stats } from "./game";
import type { Exercise, Part, Question } from "./types";

/** Un exercice tel qu'il est joué : son support + les questions retenues. */
export interface SessionItem {
  exercise: Exercise;
  questions: Question[];
  /** true = os déterré (question ratée un autre jour). */
  bone: boolean;
}

export type SessionMode = "express" | "part" | "bones" | "battle";

export interface SessionPlan {
  mode: SessionMode;
  part?: Part;
  items: SessionItem[];
  questionCount: number;
  /** Durée totale en secondes, ou null en mode libre. */
  timeLimit: number | null;
}

export const QUESTION_INDEX: Record<string, { exercise: Exercise; question: Question }> = Object.fromEntries(
  TOEIC_EXERCISES.flatMap((exercise) => exercise.questions.map((question) => [question.id, { exercise, question }])),
);

/** Rythme inspiré du vrai test. */
export const SECONDS_PER_QUESTION: Record<Part, number> = { 1: 35, 2: 30, 3: 45, 4: 45, 5: 30, 6: 40, 7: 70 };
const PART_SESSION_SIZE: Record<Part, number> = { 1: 4, 2: 6, 3: 6, 4: 6, 5: 8, 6: 8, 7: 8 };

export const EXPRESS_QUESTIONS = 10;
export const EXPRESS_SECONDS = 5 * 60;
export const BATTLE_QUESTIONS = 10;
export const BATTLE_SECONDS = 5 * 60;

type Rand = () => number;

function scoreExercise(e: Exercise, est: number, stats: Stats, rand: Rand): number {
  // Proximité avec le niveau estimé (courbe en cloche)
  const d = (LEVEL_CENTER[e.level] - est) / 170;
  let s = 3 * Math.exp(-d * d);

  // Points faibles
  let weakness = 0;
  for (const q of e.questions) {
    const st = stats.skills?.[q.skill];
    if (st && st.t >= 2) weakness += 1 - st.c / st.t;
  }
  s += (weakness / e.questions.length) * 2;

  // Nouveauté
  const seen = stats.seen?.[e.id] ?? 0;
  s += seen === 0 ? 1.5 : -Math.min(seen, 4) * 0.45;

  return s + rand() * 1.4;
}

function plan(mode: SessionMode, items: SessionItem[], timed: boolean, part?: Part, fixed?: number): SessionPlan {
  const sorted = [...items].sort((a, b) => a.exercise.part - b.exercise.part);
  const questionCount = sorted.reduce((n, it) => n + it.questions.length, 0);
  const computed = sorted.reduce((t, it) => t + it.questions.length * SECONDS_PER_QUESTION[it.exercise.part], 0);
  return { mode, part, items: sorted, questionCount, timeLimit: timed ? (fixed ?? computed) : null };
}

/** Regroupe des questions (os) par exercice, en gardant le support d'origine. */
function itemsFromQuestionIds(ids: string[]): SessionItem[] {
  const byEx = new Map<string, SessionItem>();
  for (const id of ids) {
    const hit = QUESTION_INDEX[id];
    if (!hit) continue;
    const it = byEx.get(hit.exercise.id) ?? { exercise: hit.exercise, questions: [], bone: true };
    it.questions.push(hit.question);
    byEx.set(hit.exercise.id, it);
  }
  for (const it of byEx.values()) {
    it.questions.sort((a, b) => it.exercise.questions.indexOf(a) - it.exercise.questions.indexOf(b));
  }
  return [...byEx.values()];
}

/**
 * Construit une session. Utilise Math.random : à appeler depuis un gestionnaire
 * d'événement, jamais pendant le rendu.
 */
export function buildSession(
  opts: { mode: SessionMode; part?: Part; timed: boolean; est: number; stats: Stats; dueBones: string[] },
  rand: Rand = Math.random,
): SessionPlan | null {
  const { mode, est, stats, dueBones } = opts;

  if (mode === "bones") {
    const items = itemsFromQuestionIds(dueBones.slice(0, 12));
    return items.length ? plan("bones", items, opts.timed) : null;
  }

  if (mode === "express") {
    // Balade Express : jusqu'à 4 os à ronger + des questions neuves adaptées au niveau
    const boneItems = itemsFromQuestionIds(dueBones);
    const picked: SessionItem[] = [];
    let total = 0;
    for (const it of boneItems) {
      if (total + it.questions.length > 4) continue;
      picked.push(it);
      total += it.questions.length;
    }
    const used = new Set(picked.map((p) => p.exercise.id));
    const ranked = TOEIC_EXERCISES.filter((e) => !used.has(e.id))
      .map((e) => ({ e, s: scoreExercise(e, est, stats, rand) }))
      .sort((a, b) => b.s - a.s);
    const perPart: Partial<Record<Part, number>> = {};
    let usedSet = false;
    for (const { e } of ranked) {
      const n = e.questions.length;
      if (total + n > EXPRESS_QUESTIONS) continue;
      if (n > 1) {
        // Une seule série (conversation, texte…) pour tenir en 5 minutes
        if (usedSet || n > 4) continue;
        usedSet = true;
      }
      if ((perPart[e.part] ?? 0) >= 3) continue;
      picked.push({ exercise: e, questions: e.questions, bone: false });
      perPart[e.part] = (perPart[e.part] ?? 0) + 1;
      total += n;
      if (total === EXPRESS_QUESTIONS) break;
    }
    return plan("express", picked, true, undefined, EXPRESS_SECONDS);
  }

  if (mode === "part" && opts.part) {
    const part = opts.part;
    const ranked = TOEIC_EXERCISES.filter((e) => e.part === part)
      .map((e) => ({ e, s: scoreExercise(e, est, stats, rand) }))
      .sort((a, b) => b.s - a.s);
    const picked: SessionItem[] = [];
    let total = 0;
    for (const { e } of ranked) {
      if (total >= PART_SESSION_SIZE[part]) break;
      picked.push({ exercise: e, questions: e.questions, bone: false });
      total += e.questions.length;
    }
    return plan("part", picked, opts.timed, part);
  }

  return null;
}

/** Les duels n'utilisent que des questions « une à une » : photos, questions-réponses, phrases à trous. */
export const BATTLE_POOL: Exercise[] = TOEIC_EXERCISES.filter(
  (e) => e.questions.length === 1 && (e.part === 1 || e.part === 2 || e.part === 5),
);

export function pickBattleQuestions(est: number, rand: Rand = Math.random): string[] {
  const byPart = (p: Part, n: number) =>
    BATTLE_POOL.filter((e) => e.part === p)
      .map((e) => ({ e, s: 3 * Math.exp(-(((LEVEL_CENTER[e.level] - est) / 220) ** 2)) + rand() * 2.5 }))
      .sort((a, b) => b.s - a.s)
      .slice(0, n)
      .map(({ e }) => e.questions[0].id);
  return [...byPart(1, 2), ...byPart(2, 3), ...byPart(5, 5)];
}

export function battlePlan(questionIds: string[]): SessionPlan {
  const items: SessionItem[] = questionIds
    .map((id) => QUESTION_INDEX[id])
    .filter(Boolean)
    .map(({ exercise, question }) => ({ exercise, questions: [question], bone: false }));
  // L'ordre est conservé : les deux joueurs voient exactement la même série
  return { mode: "battle", items, questionCount: items.length, timeLimit: BATTLE_SECONDS };
}

/**
 * Temps de réponse « utile » en duel : on retire la durée moyenne de l'audio
 * pour ne pas pénaliser les questions d'écoute.
 */
export function effectiveMs(part: Part, ms: number): number {
  const allowance = part === 1 ? 16000 : part === 2 ? 9000 : 0;
  return Math.max(0, ms - allowance);
}

export const PART_LABEL = (p: Part) => `Part ${p} · ${PART_INFO[p].fr}`;
