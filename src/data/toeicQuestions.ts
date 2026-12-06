import type { Exercise, Level, Part, Skill, Theme } from "../lib/types";
import { listeningExercises } from "./questions/listening";
import { readingExercises } from "./questions/reading";

/**
 * Banque d'exercices TOEIC Fighter.
 * Un « exercice » = un stimulus (photo, audio, texte) + 1 à 5 questions,
 * exactement comme dans le vrai test (ex. : 1 conversation Part 3 = 3 questions).
 */
export const TOEIC_EXERCISES: Exercise[] = [...listeningExercises, ...readingExercises];

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(
  TOEIC_EXERCISES.map((e) => [e.id, e]),
);

export const TOTAL_QUESTIONS = TOEIC_EXERCISES.reduce((n, e) => n + e.questions.length, 0);

export const LISTENING_PARTS: Part[] = [1, 2, 3, 4];
export const READING_PARTS: Part[] = [5, 6, 7];

export const PART_INFO: Record<
  Part,
  { name: string; fr: string; section: "listening" | "reading"; blurb: string; emoji: string }
> = {
  1: {
    name: "Photographs",
    fr: "Photos",
    section: "listening",
    emoji: "📸",
    blurb: "Une scène, 4 phrases à l'oral : trouve celle qui la décrit.",
  },
  2: {
    name: "Question-Response",
    fr: "Questions-Réponses",
    section: "listening",
    emoji: "💬",
    blurb: "Une question, 3 réponses orales. Gare aux pièges sonores !",
  },
  3: {
    name: "Conversations",
    fr: "Conversations",
    section: "listening",
    emoji: "👥",
    blurb: "Un dialogue de bureau + 3 questions de compréhension.",
  },
  4: {
    name: "Talks",
    fr: "Annonces & discours",
    section: "listening",
    emoji: "📢",
    blurb: "Annonces, messages vocaux, réunions + 3 questions.",
  },
  5: {
    name: "Incomplete Sentences",
    fr: "Phrases à trous",
    section: "reading",
    emoji: "✏️",
    blurb: "Grammaire, nature des mots, temps et vocabulaire.",
  },
  6: {
    name: "Text Completion",
    fr: "Textes à compléter",
    section: "reading",
    emoji: "📝",
    blurb: "E-mails et mémos avec 4 trous, dont une phrase entière.",
  },
  7: {
    name: "Reading Comprehension",
    fr: "Compréhension écrite",
    section: "reading",
    emoji: "📚",
    blurb: "E-mails, factures, articles, chats, doubles et triples passages.",
  },
};

export const LEVEL_INFO: Record<
  Level,
  { label: string; short: string; range: string; focus: string; color: string }
> = {
  foundation: {
    label: "Apprentie Fighter",
    short: "Fondations",
    range: "< 550",
    focus: "Grammaire essentielle, vocabulaire business de base, phrases courtes.",
    color: "mint",
  },
  challenger: {
    label: "Challenger",
    short: "Objectif 785+",
    range: "550 – 785",
    focus: "Pièges de temps, prépositions, phrasal verbs, textes moyens.",
    color: "peach",
  },
  champion: {
    label: "Championne",
    short: "Objectif 900+",
    range: "> 785",
    focus: "Grammaire fine, vocabulaire idiomatique, doubles et triples passages, distracteurs phonétiques.",
    color: "lavender",
  },
};

export const SKILL_LABELS: Record<Skill, string> = {
  "description-photo": "Description de photos",
  "pieges-sonores": "Pièges sonores",
  "question-wh": "Questions en Wh-",
  "reponse-indirecte": "Réponses indirectes",
  "comprehension-globale": "Idée générale",
  "comprehension-detail": "Détails précis",
  inference: "Inférence",
  "intention-locuteur": "Intention du locuteur",
  graphique: "Questions graphiques",
  "temps-verbaux": "Temps verbaux",
  "voix-passive": "Voix passive",
  "famille-de-mots": "Nature des mots",
  prepositions: "Prépositions",
  connecteurs: "Connecteurs logiques",
  pronoms: "Pronoms",
  comparatifs: "Comparatifs",
  "phrasal-verbs": "Phrasal verbs",
  vocabulaire: "Vocabulaire",
  "subjonctif-conditionnel": "Subjonctif & conditionnel",
  "insertion-phrase": "Insertion de phrase",
};

export const THEME_LABELS: Record<Theme, string> = {
  rh: "Ressources humaines",
  reunions: "Réunions",
  logistique: "Logistique",
  voyages: "Voyages d'affaires",
  finance: "Finance",
  "service-client": "Service client",
  informatique: "Informatique",
  contrats: "Contrats",
  annonces: "Annonces",
  marketing: "Marketing",
  bureau: "Vie de bureau",
};

export const LETTERS = ["A", "B", "C", "D"] as const;
