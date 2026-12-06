import type { Level, Part, Skill } from "./types";

// ───────────── Types des lignes Supabase ─────────────

export type Coat = "black_tan" | "chocolate" | "dapple" | "long_hair";
export type AccessoryId = "bandana" | "glasses" | "sweater" | "collar" | "beret" | "kennel" | "duo_scarf";

export interface Stat {
  c: number;
  t: number;
}

export interface Stats {
  skills?: Partial<Record<Skill, Stat>>;
  parts?: Partial<Record<string, Stat>>;
  /** Nombre de passages par exercice (pour privilégier la nouveauté). */
  seen?: Record<string, number>;
  bestCombo?: number;
  sessions?: number;
}

export interface ProfileRow {
  id: string;
  username: string;
  toeic_score: number | null;
  target_score: number;
  est_score: number;
  streak_count: number;
  last_study_date: string | null;
  kibbles: number;
  xp: number;
  total_answers: number;
  correct_answers: number;
  stats: Stats;
  created_at: string;
}

export interface DogRow {
  id: string;
  user_id: string;
  name: string;
  coat_type: Coat;
  hunger: number;
  happiness: number;
  last_fed_at: string;
  last_petted_at: string;
  equipped_accessories: AccessoryId[];
  unlocked_accessories: AccessoryId[];
}

export interface FriendshipRow {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: "pending" | "accepted";
  last_bark_at: string | null;
  created_at: string;
}

export interface BoneRow {
  id: string;
  question_id: string;
  next_review_at: string;
  mastery_level: number;
  created_at: string;
}

export interface BattleRow {
  id: string;
  challenger_id: string;
  opponent_id: string;
  mode: "async" | "realtime";
  status: "pending" | "active" | "finished";
  question_ids: string[];
  challenger_score: number | null;
  challenger_correct: number | null;
  challenger_time_ms: number | null;
  opponent_score: number | null;
  opponent_correct: number | null;
  opponent_time_ms: number | null;
  winner_id: string | null;
  created_at: string;
  finished_at: string | null;
}

export interface DuoRow {
  id: string;
  user1_id: string;
  user2_id: string;
  weekly_target: number;
  current_progress: number;
  week_start: string;
  reward_unlocked: boolean;
}

export interface BarkRow {
  id: string;
  from_id: string;
  to_id: string;
  created_at: string;
  seen_at: string | null;
}

// ───────────── Robes ─────────────

export interface CoatPalette {
  label: string;
  body: string;
  shade: string;
  tan: string;
  ear: string;
  nose: string;
  spots?: string;
  longHair?: boolean;
}

export const COATS: Record<Coat, CoatPalette> = {
  black_tan: {
    label: "Noir & Feu",
    body: "#3d2c29",
    shade: "#2a1e1c",
    tan: "#c98a4b",
    ear: "#2f2220",
    nose: "#1c1412",
  },
  chocolate: {
    label: "Chocolat",
    body: "#7a4a2e",
    shade: "#5f3820",
    tan: "#dba56e",
    ear: "#653b23",
    nose: "#3a2216",
  },
  dapple: {
    label: "Arlequin",
    body: "#9a6440",
    shade: "#7b4d30",
    tan: "#e2b98d",
    ear: "#82522f",
    nose: "#3a2216",
    spots: "#efe1cf",
  },
  long_hair: {
    label: "Poil long",
    body: "#b8733d",
    shade: "#99592b",
    tan: "#e7b27d",
    ear: "#a2602f",
    nose: "#3a2216",
    longHair: true,
  },
};

// ───────────── Accessoires (prix identiques à buy_accessory côté SQL) ─────────────

export type Slot = "head" | "face" | "neck" | "body" | "room";

export interface Accessory {
  id: AccessoryId;
  label: string;
  emoji: string;
  slot: Slot;
  price: number | null;
  minXp: number;
  blurb: string;
}

export const ACCESSORIES: Accessory[] = [
  { id: "bandana", label: "Bandeau de boxe pastel", emoji: "🎀", slot: "head", price: 30, minXp: 0, blurb: "Pour les duels, avec un petit cœur brodé." },
  { id: "collar", label: "Collier à médaillon", emoji: "📿", slot: "neck", price: 40, minXp: 0, blurb: "Une médaille dorée qui tinte quand il trotte." },
  { id: "glasses", label: "Lunettes d'intello", emoji: "👓", slot: "face", price: 45, minXp: 0, blurb: "Bonus de concentration en Part 7 (enfin, il le croit)." },
  { id: "beret", label: "Béret français", emoji: "🧢", slot: "head", price: 50, minXp: 0, blurb: "Très chic pour réviser en terrasse." },
  { id: "sweater", label: "Pull rayé", emoji: "🧶", slot: "body", price: 60, minXp: 100, blurb: "Tricoté main, rayures rose et crème." },
  { id: "kennel", label: "Niche décorée", emoji: "🏠", slot: "room", price: 90, minXp: 300, blurb: "Une niche avec guirlande et coussin moelleux." },
  { id: "duo_scarf", label: "Écharpe duo assortie", emoji: "🧣", slot: "neck", price: null, minXp: 0, blurb: "Se débloque en réussissant un objectif de Promenade en duo." },
];

export const ACCESSORY_BY_ID = Object.fromEntries(ACCESSORIES.map((a) => [a.id, a])) as Record<AccessoryId, Accessory>;

/** Équipe un accessoire en retirant celui qui occupe le même emplacement. */
export function toggleEquip(equipped: AccessoryId[], id: AccessoryId): AccessoryId[] {
  if (equipped.includes(id)) return equipped.filter((e) => e !== id);
  const slot = ACCESSORY_BY_ID[id].slot;
  return [...equipped.filter((e) => ACCESSORY_BY_ID[e]?.slot !== slot), id];
}

// ───────────── Grades ─────────────

export interface Grade {
  id: "puppy" | "explorer" | "challenger" | "elite";
  label: string;
  emoji: string;
  rule: string;
}

export const GRADES: Grade[] = [
  { id: "puppy", label: "Chiot Débutant", emoji: "🐶", rule: "Dès l'adoption (0 XP)" },
  { id: "explorer", label: "Teckel Explorateur", emoji: "🧭", rule: "150 XP" },
  { id: "challenger", label: "Saucisse Challenger", emoji: "🌭", rule: "Niveau estimé 785+ et 400 XP" },
  { id: "elite", label: "Teckel d'Élite", emoji: "🏆", rule: "Niveau estimé 900+ et 800 XP" },
];

export function gradeIndex(xp: number, est: number): number {
  if (xp >= 800 && est >= 900) return 3;
  if (xp >= 400 && est >= 785) return 2;
  if (xp >= 150) return 1;
  return 0;
}

export function nextGradeHint(xp: number, est: number): string | null {
  const g = gradeIndex(xp, est);
  if (g === 0) return `Encore ${150 - xp} XP pour devenir Teckel Explorateur`;
  if (g === 1) {
    const parts = [];
    if (xp < 400) parts.push(`${400 - xp} XP`);
    if (est < 785) parts.push(`un niveau estimé de 785 (actuellement ~${est})`);
    return `Saucisse Challenger : il te manque ${parts.join(" et ")}`;
  }
  if (g === 2) {
    const parts = [];
    if (xp < 800) parts.push(`${800 - xp} XP`);
    if (est < 900) parts.push(`un niveau estimé de 900 (actuellement ~${est})`);
    return `Teckel d'Élite : il te manque ${parts.join(" et ")}`;
  }
  return null;
}

// ───────────── Jauges (même formule que feed_dog côté SQL) ─────────────

/** Satiété actuelle : -2 points par heure depuis le dernier repas. */
export function hungerNow(dog: Pick<DogRow, "hunger" | "last_fed_at">, now: number): number {
  const elapsed = Math.max(0, now - Date.parse(dog.last_fed_at));
  return Math.max(0, dog.hunger - Math.floor(elapsed / 1_800_000));
}

/** Bonheur actuel : -1,5 point par heure sans caresse. */
export function happinessNow(dog: Pick<DogRow, "happiness" | "last_petted_at">, now: number): number {
  const elapsed = Math.max(0, now - Date.parse(dog.last_petted_at));
  return Math.max(0, dog.happiness - Math.floor(elapsed / 2_400_000));
}

// ───────────── Dates locales ─────────────

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function daysBetween(a: string, b: string): number {
  const [ya, ma, da] = a.split("-").map(Number);
  const [yb, mb, db] = b.split("-").map(Number);
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86_400_000);
}

/** Minuit local du lendemain : quand l'os enterré pourra être déterré. */
export function nextLocalMidnight(now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
  return d.toISOString();
}

/** Série visible : elle reste vivante si la dernière révision date d'hier ou d'aujourd'hui. */
export function liveStreak(p: Pick<ProfileRow, "streak_count" | "last_study_date">, today: string): number {
  if (!p.last_study_date || !today) return 0;
  return daysBetween(p.last_study_date, today) <= 1 ? p.streak_count : 0;
}

/** Après 48 h sans révision, le teckel fait la sieste sous sa couverture. */
export function isNapping(p: Pick<ProfileRow, "last_study_date" | "created_at">, today: string): boolean {
  if (!today) return false;
  const ref = p.last_study_date ?? p.created_at.slice(0, 10);
  return daysBetween(ref, today) >= 2;
}

export function studiedToday(p: Pick<ProfileRow, "last_study_date">, today: string): boolean {
  return !!today && p.last_study_date === today;
}

// ───────────── Niveau adaptatif ─────────────

export const LEVEL_CENTER: Record<Level, number> = { foundation: 450, challenger: 670, champion: 870 };

/** Mise à jour façon Elo : une bonne réponse difficile fait monter plus vite. */
export function updateEstimate(est: number, answers: { level: Level; correct: boolean }[]): number {
  let e = est;
  for (const a of answers) {
    const d = LEVEL_CENTER[a.level];
    const expected = 1 / (1 + 10 ** ((d - e) / 250));
    e += 14 * ((a.correct ? 1 : 0) - expected);
  }
  return Math.max(200, Math.min(990, Math.round(e / 5) * 5));
}

export function levelFromEstimate(est: number): Level {
  if (est < 550) return "foundation";
  if (est <= 785) return "challenger";
  return "champion";
}

// ───────────── Récompenses ─────────────

export interface AnswerResult {
  questionId: string;
  exerciseId: string;
  part: Part;
  skill: Skill;
  level: Level;
  correct: boolean;
  chosen: number | null;
  ms: number;
  bone: boolean;
}

export interface Rewards {
  kibbles: number;
  xp: number;
  detail: { label: string; kibbles: number }[];
}

export function computeRewards(results: AnswerResult[], maxCombo: number, completed: boolean): Rewards {
  const correct = results.filter((r) => r.correct).length;
  const combos = Math.floor(maxCombo / 5);
  const detail: { label: string; kibbles: number }[] = [];
  if (correct) detail.push({ label: `${correct} bonne${correct > 1 ? "s" : ""} réponse${correct > 1 ? "s" : ""}`, kibbles: correct });
  if (combos) detail.push({ label: `Combo x${maxCombo}`, kibbles: combos * 2 });
  if (completed && results.length) detail.push({ label: "Balade terminée", kibbles: 3 });
  if (completed && results.length >= 5 && correct === results.length) detail.push({ label: "Sans faute !", kibbles: 5 });
  const kibbles = detail.reduce((n, d) => n + d.kibbles, 0);
  const xp = correct * 10 + (results.length - correct) * 2 + (completed && results.length ? 20 : 0);
  return { kibbles, xp, detail };
}

export function mergeStats(stats: Stats, results: AnswerResult[], exerciseIds: string[], maxCombo: number): Stats {
  const skills = { ...(stats.skills ?? {}) };
  const parts = { ...(stats.parts ?? {}) };
  const seen = { ...(stats.seen ?? {}) };
  for (const r of results) {
    const s = skills[r.skill] ?? { c: 0, t: 0 };
    skills[r.skill] = { c: s.c + (r.correct ? 1 : 0), t: s.t + 1 };
    const p = parts[String(r.part)] ?? { c: 0, t: 0 };
    parts[String(r.part)] = { c: p.c + (r.correct ? 1 : 0), t: p.t + 1 };
  }
  for (const id of new Set(exerciseIds)) seen[id] = (seen[id] ?? 0) + 1;
  return {
    skills,
    parts,
    seen,
    bestCombo: Math.max(stats.bestCombo ?? 0, maxCombo),
    sessions: (stats.sessions ?? 0) + 1,
  };
}

/** Points de combat : 10 par bonne réponse + bonus de rapidité. */
export function battlePoints(correct: boolean, ms: number): number {
  if (!correct) return 0;
  if (ms <= 5000) return 15;
  if (ms <= 10000) return 13;
  if (ms <= 15000) return 11;
  return 10;
}

export function attackName(ms: number): string {
  if (ms <= 5000) return "Aboiement Supersonique";
  if (ms <= 10000) return "Charge Saucisse";
  return "Regard de Chien Battu";
}

export const ERROR_MESSAGES: Record<string, string> = {
  username_taken: "Ce pseudo est déjà pris par un autre teckel.",
  invalid_username: "Pseudo : 3 à 20 caractères, lettres minuscules, chiffres ou _.",
  not_enough_kibbles: "Pas assez de croquettes… Une petite balade TOEIC ?",
  not_enough_xp: "Il faut un peu plus d'XP pour débloquer cet objet.",
  already_owned: "Tu l'as déjà !",
  user_not_found: "Aucun teckel ne porte ce pseudo.",
  self: "C'est toi ! Ton teckel est déjà ton meilleur ami 🐾",
  already_barked: "Tu lui as déjà envoyé un wouf aujourd'hui.",
  already_studied: "Ton ami a déjà révisé aujourd'hui, pas besoin de wouf !",
  not_friends: "Vous devez d'abord être amis.",
  already_in_duo: "L'un de vous deux fait déjà une promenade en duo.",
  expired: "Ce défi a expiré (24 h).",
  already_submitted: "Ton score est déjà enregistré.",
  already_finished: "Ce duel est terminé.",
};

export function friendlyError(e: unknown): string {
  const msg = e && typeof e === "object" && "message" in e ? String((e as { message: unknown }).message) : String(e);
  for (const [k, v] of Object.entries(ERROR_MESSAGES)) if (msg.includes(k)) return v;
  return "Oups, quelque chose a coincé. Réessaie dans un instant.";
}
