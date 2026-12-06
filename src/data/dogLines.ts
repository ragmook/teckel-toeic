import type { Skill } from "@/lib/types";

/** À appeler uniquement dans un gestionnaire d'événement (Math.random). */
export function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

/** Choix déterministe, utilisable pendant le rendu. */
export function pickStable<T>(list: readonly T[], seed: number): T {
  return list[Math.abs(seed) % list.length];
}

export const START_LINES = (dog: string) => [
  `${dog} remue la queue : la balade commence ! 🐾`,
  `${dog} a enfilé son harnais. On y va ?`,
  `Wouf ! ${dog} est prêt à renifler tous les pièges du TOEIC.`,
];

export const CORRECT_LINES = (dog: string) => [
  `Bien joué ! ${dog} fait la toupie de joie 🌀`,
  "Exactement ! Une croquette de plus dans la gamelle 🍪",
  "Yes ! Tu as flairé le piège.",
  `${dog} te tend la patte : tope là ! 🐾`,
  "Parfait, net et précis !",
];

export const WRONG_LINES = (dog: string) => [
  `Pas grave ! ${dog} enterre cette question dans le jardin : vous la ressortirez demain 🦴`,
  "Oups, celle-là était sournoise. Lis l'explication, la prochaine est pour toi 💕",
  `${dog} pose sa tête sur tes genoux : on continue ensemble ?`,
  "Une erreur aujourd'hui, c'est un point gagné le jour J.",
];

export function comboLine(dog: string, combo: number): string | null {
  if (combo === 3) return `Combo x3 ! ${dog} court dans tous les sens 🐕💨`;
  if (combo === 5) return `Combo x5 ! +2 croquettes bonus 🍪🍪`;
  if (combo === 7) return `Combo x7 ! ${dog} hurle à la lune de fierté 🌙`;
  if (combo === 10) return `COMBO x10 !!! Saucisse légendaire 🏆`;
  if (combo > 10 && combo % 5 === 0) return `Combo x${combo} ! Rien ne vous arrête ✨`;
  return null;
}

export const SKILL_TIPS: Partial<Record<Skill, string>> = {
  "description-photo": "Astuce : s'il n'y a personne sur la photo, méfie-toi de « is being + participe ».",
  "pieges-sonores": "Astuce : une réponse qui répète un mot qui SONNE pareil est souvent un piège.",
  "question-wh": "Astuce : verrouille le premier mot (Where, When, Who…) avant tout le reste.",
  "reponse-indirecte": "Astuce : la bonne réponse est souvent indirecte (« je ne sais pas », « demande à Linda »…).",
  "comprehension-globale": "Astuce : le sujet est presque toujours donné dans les premières phrases.",
  "comprehension-detail": "Astuce : la bonne réponse REFORMULE le texte, elle ne le recopie pas.",
  inference: "Astuce : pour une inférence, cherche les indices, pas les mots exacts.",
  "intention-locuteur": "Astuce : relis ce qui est dit juste AVANT la citation.",
  graphique: "Astuce : le graphique contient souvent le piège de l'info « d'avant ».",
  "temps-verbaux": "Astuce : repère le marqueur de temps (since, next Monday, ago…).",
  "voix-passive": "Astuce : demande-toi si le sujet FAIT l'action ou la SUBIT.",
  "famille-de-mots": "Astuce : devant un nom → adjectif ; devant un adjectif ou un verbe → adverbe.",
  prepositions: "Astuce : by = échéance, until = durée, since = point de départ.",
  connecteurs: "Astuce : nom après le blanc → préposition (despite, due to) ; phrase → conjonction (although, because).",
  pronoms: "Astuce : devant un nom, il faut un déterminant (their, its), jamais un pronom.",
  comparatifs: "Astuce : « than » → comparatif ; « the most » ne se renforce qu'avec « by far ».",
  "phrasal-verbs": "Astuce : put off = postpone, carry out = perform, set up = establish.",
  vocabulaire: "Astuce : vérifie la construction (result IN, comply WITH, subject TO).",
  "subjonctif-conditionnel": "Astuce : insist / require / suggest that + base verbale sans -s.",
  "insertion-phrase": "Astuce : les petits mots (also, this, there, however) relient la phrase à son contexte.",
};

export const TIME_UP = "Gong ! Le temps est écoulé. On regarde tes réponses ensemble.";

export function recapLine(dog: string, rate: number): string {
  if (rate >= 0.9) return `Balade parfaite ! ${dog} est le teckel le plus fier du parc 🏆`;
  if (rate >= 0.7) return `Super balade ! ${dog} a la truffe qui frétille de bonheur 💪`;
  if (rate >= 0.5) return `Belle sortie ! Les os ratés sont enterrés : ${dog} les déterrera demain.`;
  return `Balade difficile, mais chaque erreur revue = des points le jour J. ${dog} reste collé à toi 💕`;
}

export const HOME_GREETINGS = (dog: string) => [
  `${dog} t'attendait près de la porte !`,
  `${dog} a rapporté sa balle. Une petite balade TOEIC avant de jouer ?`,
  "Les petites sessions régulières battent les grosses révisions de dernière minute.",
  `${dog} a flairé un os dans le jardin… 🦴`,
  `Une bonne réponse = une croquette pour ${dog}. Il compte sur toi 🐾`,
];
