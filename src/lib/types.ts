// Types partagés de TOEIC Fighter

export type Level = "foundation" | "challenger" | "champion";
export type Part = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type Theme =
  | "rh"
  | "reunions"
  | "logistique"
  | "voyages"
  | "finance"
  | "service-client"
  | "informatique"
  | "contrats"
  | "annonces"
  | "marketing"
  | "bureau";

export type Skill =
  | "description-photo"
  | "pieges-sonores"
  | "question-wh"
  | "reponse-indirecte"
  | "comprehension-globale"
  | "comprehension-detail"
  | "inference"
  | "intention-locuteur"
  | "graphique"
  | "temps-verbaux"
  | "voix-passive"
  | "famille-de-mots"
  | "prepositions"
  | "connecteurs"
  | "pronoms"
  | "comparatifs"
  | "phrasal-verbs"
  | "vocabulaire"
  | "subjonctif-conditionnel"
  | "insertion-phrase";

export type Speaker = "M" | "W";
export type Accent = "US" | "UK" | "AU";

export interface AudioLine {
  speaker: Speaker;
  accent: Accent;
  text: string;
  /** Prénom affiché dans le script (conversations à 3 voix). */
  name?: string;
}

export interface Question {
  id: string;
  /** Énoncé imprimé (absent pour Part 1 et 2, où tout est oral). */
  prompt?: string;
  choices: string[];
  /** Index de la bonne réponse dans `choices`. */
  answer: number;
  /** Explication pédagogique en français. */
  explanation: string;
  skill: Skill;
}

export interface Scene {
  /** Composition d'emojis qui sert de « photo ». */
  emoji: string;
  /** Description de la photo, en français pour ne pas souffler le vocabulaire anglais. */
  description: string;
}

export interface DataTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export type DocKind =
  | "email"
  | "memo"
  | "notice"
  | "article"
  | "invoice"
  | "chat"
  | "letter"
  | "webpage"
  | "press-release";

export interface ReadingDoc {
  kind: DocKind;
  heading?: string;
  meta?: { label: string; value: string }[];
  /**
   * Paragraphes. `{{n}}` = trou n° n (Part 6, n = rang de la question dans l'exercice).
   * `[[n]]` = position d'insertion n° n (Part 7).
   */
  paragraphs?: string[];
  table?: DataTable;
  chat?: { author: string; time: string; text: string }[];
  footer?: string;
}

export interface Exercise {
  id: string;
  part: Part;
  level: Level;
  theme: Theme;
  title: string;
  questions: Question[];
  /** Part 1 : la photo simulée. */
  scene?: Scene;
  /** Part 2 : la question ; Part 3 : la conversation ; Part 4 : l'annonce. */
  audio?: AudioLine[];
  /** Parts 1 et 2 : voix qui lit les propositions (A), (B), (C)... */
  choiceVoice?: { speaker: Speaker; accent: Accent };
  /** Parts 3 et 4 : « Look at the graphic ». */
  graphic?: DataTable;
  /** Parts 6 et 7 : un ou plusieurs documents. */
  documents?: ReadingDoc[];
}
