import type { Level, Part, Skill } from "./types";

// ───────────── Types des lignes Supabase ─────────────

export type Coat = "black_tan" | "chocolate" | "red" | "dapple" | "cream" | "brindle";
export type FurLength = "short" | "long";
export type Personality = "playful" | "foodie" | "nerd" | "fighter";
export type RoomTheme = "cosy" | "garden" | "park" | "annecy";
export type WearableId =
  | "hachimaki"
  | "round_glasses"
  | "beret"
  | "red_scarf"
  | "bow_tie"
  | "sailor_sweater"
  | "gold_collar"
  | "champion_crown"
  | "duo_scarf";
export type AccessoryId = WearableId | "kennel" | "theme_garden" | "theme_park" | "theme_annecy";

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
  fur_length: FurLength;
  personality: Personality;
  room_theme: RoomTheme;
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
  /** Marques feu (sourcils, museau, pattes, poitrail) */
  tan?: string;
  ear: string;
  nose: string;
  spots?: string;
  stripes?: string;
  muzzle: string;
}

export const COATS: Record<Coat, CoatPalette> = {
  black_tan: { label: "Noir & Feu", body: "#3a2a27", shade: "#271c1a", tan: "#c98a4b", ear: "#2d201e", nose: "#1c1412", muzzle: "#c98a4b" },
  chocolate: { label: "Chocolat & Feu", body: "#6e4129", shade: "#52301d", tan: "#dba56e", ear: "#5c361f", nose: "#3a2216", muzzle: "#dba56e" },
  red: { label: "Fauve", body: "#c0703a", shade: "#9b5428", ear: "#a65b2b", nose: "#3a2216", muzzle: "#c97c45" },
  dapple: { label: "Arlequin", body: "#8e5b3a", shade: "#70452b", tan: "#e2b98d", ear: "#7a4c2e", nose: "#3a2216", spots: "#efe1cf", muzzle: "#e2b98d" },
  cream: { label: "Crème doré", body: "#e8c28e", shade: "#cda06b", ear: "#d9ab72", nose: "#4a3024", muzzle: "#f1d3a8" },
  brindle: { label: "Bringé", body: "#9a6a42", shade: "#7a4f2e", ear: "#6b4426", nose: "#2a1e1c", stripes: "#4a2f1d", muzzle: "#a8784e" },
};

export const COAT_ORDER: Coat[] = ["black_tan", "chocolate", "red", "dapple", "cream", "brindle"];

export const FUR_LABEL: Record<FurLength, string> = { short: "Poil ras", long: "Poil long" };

export const PERSONALITIES: Record<Personality, { label: string; emoji: string; blurb: string }> = {
  playful: { label: "Joueur", emoji: "🎾", blurb: "Toujours partant pour une balle… ou une Part 2." },
  foodie: { label: "Gourmand", emoji: "🍪", blurb: "Chaque bonne réponse sent la croquette." },
  nerd: { label: "Intello", emoji: "📚", blurb: "Adore la grammaire de la Part 5. Si, si." },
  fighter: { label: "Bagarreur", emoji: "🥊", blurb: "Ne vit que pour l'arène et les combos." },
};

// ───────────── Décors ─────────────

export interface ThemeInfo {
  id: RoomTheme;
  label: string;
  item: AccessoryId | null;
  wall: [string, string];
  floor: [string, string];
  window: [string, string];
  outside: [string, string];
  accent: string;
}

export const THEMES: Record<RoomTheme, ThemeInfo> = {
  cosy: { id: "cosy", label: "Salon Cosy", item: null, wall: ["#fbe9dc", "#f6dcc9"], floor: ["#e7b98a", "#d59c68"], window: ["#cfe9ff", "#eaf6ff"], outside: ["#bfe6c9", "#9fd4ad"], accent: "#e08e76" },
  garden: { id: "garden", label: "Jardin Fleuri", item: "theme_garden", wall: ["#eaf6e4", "#d8efd0"], floor: ["#d9c19a", "#c2a578"], window: ["#d8f0ff", "#f2fbff"], outside: ["#c9eeb7", "#a5dc8f"], accent: "#ff9db6" },
  park: { id: "park", label: "Parc Nintendogs", item: "theme_park", wall: ["#e3f1fb", "#d0e6f6"], floor: ["#bfe3a6", "#9fd185"], window: ["#c5e6ff", "#eaf6ff"], outside: ["#b5e3a0", "#8fd07a"], accent: "#8fd6b3" },
  annecy: { id: "annecy", label: "Rives du Lac d'Annecy", item: "theme_annecy", wall: ["#e9eef8", "#d9e1f2"], floor: ["#d8c3a5", "#c0a684"], window: ["#9fd3f0", "#dff1fb"], outside: ["#7cc3e6", "#4fa6d4"], accent: "#6aa8d8" },
};

// ───────────── Accessoires (prix identiques à buy_accessory côté SQL) ─────────────

export type Slot = "head" | "face" | "neck" | "body" | "room" | "theme";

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
  { id: "hachimaki", label: "Hachimaki pastel", emoji: "🎌", slot: "head", price: 30, minXp: 0, blurb: "Le bandeau de combat de TOEIC Fighter, en version rose bonbon." },
  { id: "red_scarf", label: "Foulard rouge", emoji: "🧣", slot: "neck", price: 35, minXp: 0, blurb: "Noué façon cow-boy, pour les balades au grand air." },
  { id: "bow_tie", label: "Nœud papillon", emoji: "🎀", slot: "neck", price: 40, minXp: 0, blurb: "Pour réussir son entretien d'embauche en Part 3." },
  { id: "round_glasses", label: "Lunettes rondes d'intello", emoji: "👓", slot: "face", price: 45, minXp: 0, blurb: "Bonus de concentration en Part 7 (enfin, il le croit)." },
  { id: "beret", label: "Béret français", emoji: "🎨", slot: "head", price: 50, minXp: 0, blurb: "Très chic pour réviser en terrasse." },
  { id: "gold_collar", label: "Collier à médaille dorée", emoji: "🏅", slot: "neck", price: 60, minXp: 50, blurb: "Une médaille qui tinte quand il trotte." },
  { id: "sailor_sweater", label: "Pull marin rayé", emoji: "⚓", slot: "body", price: 70, minXp: 100, blurb: "Rayures bleu marine, col bateau, allure de Breton." },
  { id: "champion_crown", label: "Couronne de champion", emoji: "👑", slot: "head", price: 150, minXp: 800, blurb: "Réservée aux teckels qui ont beaucoup révisé." },
  { id: "duo_scarf", label: "Écharpe duo assortie", emoji: "💞", slot: "neck", price: null, minXp: 0, blurb: "Se débloque en réussissant un objectif de Promenade en duo." },
  { id: "kennel", label: "Niche décorée", emoji: "🏠", slot: "room", price: 90, minXp: 200, blurb: "Une niche avec guirlande et coussin moelleux, dans la pièce." },
  { id: "theme_garden", label: "Décor Jardin Fleuri", emoji: "🌷", slot: "theme", price: 80, minXp: 100, blurb: "Murs vert tendre et parterre de tulipes." },
  { id: "theme_park", label: "Décor Parc Nintendogs", emoji: "🌳", slot: "theme", price: 120, minXp: 250, blurb: "Pelouse moelleuse et ciel bleu jusque dans le salon." },
  { id: "theme_annecy", label: "Décor Rives du Lac d'Annecy", emoji: "⛰️", slot: "theme", price: 180, minXp: 500, blurb: "Vue sur le lac turquoise et les montagnes." },
];

export const ACCESSORY_BY_ID = Object.fromEntries(ACCESSORIES.map((a) => [a.id, a])) as Record<AccessoryId, Accessory>;

const WEARABLE_SLOTS: Slot[] = ["head", "face", "neck", "body"];

/** Accessoires portés par le teckel (sans les objets de décor). */
export function wearables(list: AccessoryId[]): WearableId[] {
  return list.filter((a) => WEARABLE_SLOTS.includes(ACCESSORY_BY_ID[a]?.slot)) as WearableId[];
}

/** Infos du teckel transmises aux écrans de quiz et de récap. */
export interface DogInfo {
  name: string;
  coat: Coat;
  fur: FurLength;
  accessories: WearableId[];
  personality: Personality;
}

export function dogInfo(dog: DogRow): DogInfo {
  return {
    name: dog.name,
    coat: dog.coat_type,
    fur: dog.fur_length ?? "short",
    accessories: wearables(dog.equipped_accessories),
    personality: dog.personality ?? "playful",
  };
}

/** Ce qu'il faut pour dessiner un teckel. */
export function dogLook(dog: Pick<DogRow, "coat_type" | "fur_length" | "equipped_accessories">) {
  return { coat: dog.coat_type, fur: dog.fur_length ?? "short", accessories: wearables(dog.equipped_accessories) };
}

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

/** 1 = Charge Saucisse, 2 = Aboiement Supersonique, 3 = Regard de Chien Battu. */
export function attackKind(ms: number): 1 | 2 | 3 {
  if (ms <= 5000) return 2;
  if (ms <= 10000) return 1;
  return 3;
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
  theme_locked: "Ce décor n'est pas encore débloqué.",
  accessory_locked: "Cet accessoire n'est pas encore débloqué.",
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
