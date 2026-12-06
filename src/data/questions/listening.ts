import type { Exercise } from "../../lib/types";

// =====================================================================
// LISTENING — Parts 1 à 4
// Exercices originaux rédigés au format ETS (aucune question officielle copiée).
// =====================================================================

// ---------------------------------------------------------------------
// PART 1 — Photographs (4 propositions orales, aucune n'est imprimée)
// ---------------------------------------------------------------------
const part1: Exercise[] = [
  {
    id: "p1-f1",
    part: 1,
    level: "foundation",
    theme: "bureau",
    title: "À la photocopieuse",
    scene: {
      emoji: "👩‍💼 🖨️ 📄",
      description:
        "Une femme se tient debout devant une photocopieuse. Elle pose une feuille sur la vitre de l'appareil. Derrière elle, des classeurs sont rangés sur une étagère.",
    },
    choiceVoice: { speaker: "M", accent: "US" },
    questions: [
      {
        id: "p1-f1-q1",
        choices: [
          "The woman is opening a window.",
          "The woman is placing a document on a copier.",
          "The woman is repairing a printer.",
          "The woman is filing some folders.",
        ],
        answer: 1,
        skill: "description-photo",
        explanation:
          "« placing a document on a copier » décrit exactement l'action visible : elle pose une feuille sur la photocopieuse. (A) Il n'y a pas de fenêtre : c'est un piège visuel avec la « vitre » de l'appareil. (C) Elle utilise la machine, elle ne la répare pas. (D) Les classeurs sont bien sur la photo, mais elle ne range rien : piège classique de l'objet présent avec une action fausse.",
      },
    ],
  },
  {
    id: "p1-f2",
    part: 1,
    level: "foundation",
    theme: "logistique",
    title: "Dans l'entrepôt",
    scene: {
      emoji: "👷 🚜 📦📦",
      description:
        "Dans un entrepôt, un homme casqué conduit un chariot élévateur qui transporte une palette de cartons fermés. Au fond, de hautes étagères métalliques sont remplies de marchandises.",
    },
    choiceVoice: { speaker: "W", accent: "UK" },
    questions: [
      {
        id: "p1-f2-q1",
        choices: [
          "A man is loading a truck.",
          "Some boxes are being unpacked.",
          "A man is operating a forklift.",
          "The shelves are empty.",
        ],
        answer: 2,
        skill: "description-photo",
        explanation:
          "« operating a forklift » = conduire / manœuvrer un chariot élévateur : c'est l'action principale. (A) Aucun camion n'est visible. (B) Les cartons sont fermés et transportés, pas déballés (« unpacked »). (D) Les étagères sont pleines, donc « empty » est faux. Vocabulaire à retenir : forklift, pallet, warehouse, to operate (a machine).",
      },
    ],
  },
  {
    id: "p1-c1",
    part: 1,
    level: "challenger",
    theme: "bureau",
    title: "Terrasse de café, tôt le matin",
    scene: {
      emoji: "🪑🪑🪑 🧱 ☕",
      description:
        "La terrasse d'un café avant l'ouverture. Les chaises sont empilées les unes sur les autres contre un mur. Les tables sont vides et personne n'apparaît sur la photo.",
    },
    choiceVoice: { speaker: "M", accent: "UK" },
    questions: [
      {
        id: "p1-c1-q1",
        choices: [
          "Some chairs are being stacked against a wall.",
          "A waiter is setting some tables.",
          "Customers are seated outside.",
          "Some chairs have been stacked against a wall.",
        ],
        answer: 3,
        skill: "description-photo",
        explanation:
          "« have been stacked » (present perfect passif) décrit un ÉTAT : les chaises SONT empilées. (A) « are being stacked » (passif progressif) signifie que quelqu'un est EN TRAIN de les empiler : impossible, il n'y a personne. C'est LE piège n°1 de la Part 1 : quand la photo ne montre personne, méfie-toi de « being + participe passé ». (B) et (C) mentionnent des personnes absentes de la photo.",
      },
    ],
  },
  {
    id: "p1-c2",
    part: 1,
    level: "challenger",
    theme: "logistique",
    title: "Sur le chantier",
    scene: {
      emoji: "👷‍♂️ 🗺️ 🚐",
      description:
        "Sur un chantier, un ouvrier porte déjà un casque de sécurité et un gilet fluorescent. Il étudie un grand plan technique déplié sur le capot d'une camionnette garée.",
    },
    choiceVoice: { speaker: "W", accent: "US" },
    questions: [
      {
        id: "p1-c2-q1",
        choices: [
          "The worker is examining a blueprint.",
          "The worker is putting on a hard hat.",
          "The worker is climbing a ladder.",
          "The van is being repaired.",
        ],
        answer: 0,
        skill: "description-photo",
        explanation:
          "« examining a blueprint » : il étudie un plan technique (blueprint). (B) Piège très fréquent : « putting on » = l'action de METTRE un vêtement ; or il porte déjà son casque. Pour un vêtement déjà porté, on dit « wearing ». (C) Il n'y a pas d'échelle. (D) « is being repaired » implique quelqu'un en train de réparer la camionnette : ce n'est pas le cas.",
      },
    ],
  },
  {
    id: "p1-ch1",
    part: 1,
    level: "champion",
    theme: "logistique",
    title: "Le port au lever du jour",
    scene: {
      emoji: "⛵ ⚓ 🛥️ 🌅",
      description:
        "Dans un port, plusieurs bateaux sont amarrés le long d'un quai en bois. Des cordages relient les coques aux bornes d'amarrage. Aucune personne n'est visible et l'eau est calme.",
    },
    choiceVoice: { speaker: "M", accent: "AU" },
    questions: [
      {
        id: "p1-ch1-q1",
        choices: [
          "Some boats are being towed out to sea.",
          "A sailor is peering over a railing.",
          "Some boats are docked at a pier.",
          "Some passengers are boarding a ferry.",
        ],
        answer: 2,
        skill: "pieges-sonores",
        explanation:
          "« docked at a pier » = amarrés à un quai : c'est l'état décrit. (B) Double piège : il n'y a personne, ET « peering » (scruter) sonne comme « pier » (quai) — un distracteur phonétique typique du niveau 900+. (A) « being towed » = en train d'être remorqués : action en cours impossible, les bateaux sont immobiles. (D) Aucun passager.",
      },
    ],
  },
  {
    id: "p1-ch2",
    part: 1,
    level: "champion",
    theme: "reunions",
    title: "Salle de réunion après la séance",
    scene: {
      emoji: "💻💻 📊 🪟",
      description:
        "Une salle de réunion vide. Plusieurs ordinateurs portables fermés sont restés sur une longue table. Un graphique est projeté sur un écran au fond de la salle et les stores sont baissés.",
    },
    choiceVoice: { speaker: "W", accent: "UK" },
    questions: [
      {
        id: "p1-ch2-q1",
        choices: [
          "A presentation is being given to some colleagues.",
          "Some laptops have been left on a table.",
          "The blinds are being lowered.",
          "Some monitors are being mounted on a wall.",
        ],
        answer: 1,
        skill: "description-photo",
        explanation:
          "« have been left on a table » : des portables ont été laissés sur la table → état résultant, aucune personne nécessaire. (A) Le graphique projeté fait penser à une présentation, mais personne ne la donne. (C) Les stores SONT baissés (« have been lowered ») ; « are being lowered » voudrait dire qu'on est en train de les baisser. (D) Aucune installation en cours.",
      },
    ],
  },
];

// ---------------------------------------------------------------------
// PART 2 — Question-Response (3 réponses orales)
// ---------------------------------------------------------------------
const part2: Exercise[] = [
  {
    id: "p2-f1",
    part: 2,
    level: "foundation",
    theme: "reunions",
    title: "Le lieu de la réunion",
    audio: [{ speaker: "W", accent: "US", text: "Where is the staff meeting being held?" }],
    choiceVoice: { speaker: "M", accent: "UK" },
    questions: [
      {
        id: "p2-f1-q1",
        choices: ["In Conference Room B.", "At ten o'clock.", "Yes, it was very helpful."],
        answer: 0,
        skill: "question-wh",
        explanation:
          "« Where » demande un LIEU → « In Conference Room B ». (B) répond à « When » : repère toujours le mot interrogatif dès le début ! (C) On ne répond jamais par « Yes / No » à une question en Wh- (Where, When, Who, Why…).",
      },
    ],
  },
  {
    id: "p2-f2",
    part: 2,
    level: "foundation",
    theme: "logistique",
    title: "Livraison de l'imprimante",
    audio: [{ speaker: "M", accent: "US", text: "When will the new printer be delivered?" }],
    choiceVoice: { speaker: "W", accent: "US" },
    questions: [
      {
        id: "p2-f2-q1",
        choices: ["It prints in color.", "By Thursday afternoon.", "To the second floor."],
        answer: 1,
        skill: "question-wh",
        explanation:
          "« When » → un moment : « By Thursday afternoon » (d'ici jeudi après-midi). (A) Piège d'association : « printer » → « prints ». Le TOEIC adore réutiliser un mot de la même famille dans une mauvaise réponse. (C) Indique un lieu, ça répondrait à « Where ».",
      },
    ],
  },
  {
    id: "p2-f3",
    part: 2,
    level: "foundation",
    theme: "marketing",
    title: "Qui s'occupe de la présentation ?",
    audio: [{ speaker: "W", accent: "UK", text: "Who's in charge of the client presentation?" }],
    choiceVoice: { speaker: "M", accent: "US" },
    questions: [
      {
        id: "p2-f3-q1",
        choices: ["About thirty slides.", "It was charged to my account.", "Ms. Tanaka from Marketing."],
        answer: 2,
        skill: "pieges-sonores",
        explanation:
          "« Who » → une PERSONNE : « Ms. Tanaka from Marketing ». (B) Piège sonore : « in charge » (responsable) / « charged » (facturé). (A) Parle du contenu de la présentation, pas de la personne responsable.",
      },
    ],
  },
  {
    id: "p2-f4",
    part: 2,
    level: "foundation",
    theme: "bureau",
    title: "Un café avant la réunion ?",
    audio: [{ speaker: "M", accent: "UK", text: "Would you like some coffee before the meeting?" }],
    choiceVoice: { speaker: "W", accent: "AU" },
    questions: [
      {
        id: "p2-f4-q1",
        choices: [
          "Yes, the meeting went well.",
          "No, thanks. I've just had one.",
          "The copy machine is broken.",
        ],
        answer: 1,
        skill: "pieges-sonores",
        explanation:
          "C'est une offre (« Would you like… ? ») → on accepte ou on refuse poliment : « No, thanks. I've just had one. » (A) Commence par « Yes » mais parle de la réunion au passé : réponse incohérente. (C) Piège sonore « coffee » / « copy ».",
      },
    ],
  },
  {
    id: "p2-c1",
    part: 2,
    level: "challenger",
    theme: "logistique",
    title: "Expédition retardée",
    audio: [{ speaker: "M", accent: "UK", text: "Why was the shipment to Boston delayed?" }],
    choiceVoice: { speaker: "W", accent: "US" },
    questions: [
      {
        id: "p2-c1-q1",
        choices: [
          "About two hundred boxes.",
          "Yes, I shipped it yesterday.",
          "The roads were closed due to heavy snow.",
        ],
        answer: 2,
        skill: "reponse-indirecte",
        explanation:
          "« Why » → une raison. La bonne réponse ne commence PAS par « Because » : elle donne directement la cause (routes fermées à cause de la neige). Au TOEIC, la bonne réponse est souvent indirecte. (A) Une quantité (How many). (B) « Yes » impossible après « Why » + répétition piège de « ship ».",
      },
    ],
  },
  {
    id: "p2-c2",
    part: 2,
    level: "challenger",
    theme: "finance",
    title: "La note de frais",
    audio: [{ speaker: "W", accent: "US", text: "Haven't you submitted your expense report yet?" }],
    choiceVoice: { speaker: "M", accent: "AU" },
    questions: [
      {
        id: "p2-c2-q1",
        choices: [
          "I'm still waiting for one receipt.",
          "The report was very expensive.",
          "No, I didn't expect it.",
        ],
        answer: 0,
        skill: "reponse-indirecte",
        explanation:
          "Question négative : « Tu n'as pas encore rendu ta note de frais ? ». « I'm still waiting for one receipt » répond indirectement : non, il lui manque un reçu. (B) Piège sonore « expense » / « expensive ». (C) Piège sonore « expense » / « expect ». Retiens : expense report = note de frais, receipt = reçu.",
      },
    ],
  },
  {
    id: "p2-c3",
    part: 2,
    level: "challenger",
    theme: "voyages",
    title: "Taxi ou métro ?",
    audio: [
      { speaker: "M", accent: "US", text: "Should we take a taxi or the subway to the airport?" },
    ],
    choiceVoice: { speaker: "W", accent: "UK" },
    questions: [
      {
        id: "p2-c3-q1",
        choices: [
          "Yes, we should.",
          "The train is usually faster at this hour.",
          "It lands at Gate 12.",
        ],
        answer: 1,
        skill: "reponse-indirecte",
        explanation:
          "Question à choix (A or B ?) → on ne répond pas par « Yes / No ». La réponse « The train is usually faster at this hour » choisit indirectement le métro. (A) « Yes » ne veut rien dire face à un choix. (C) Association d'idées avec « airport », mais « lands » parle de l'atterrissage d'un avion.",
      },
    ],
  },
  {
    id: "p2-c4",
    part: 2,
    level: "challenger",
    theme: "finance",
    title: "Les chiffres trimestriels",
    audio: [{ speaker: "W", accent: "AU", text: "The quarterly figures are ready, aren't they?" }],
    choiceVoice: { speaker: "M", accent: "US" },
    questions: [
      {
        id: "p2-c4-q1",
        choices: ["Four quarters a year.", "I'm ready when you are.", "Linda is finalizing them now."],
        answer: 2,
        skill: "reponse-indirecte",
        explanation:
          "Question-tag (« …, aren't they? ») : on demande une confirmation. « Linda is finalizing them now » = pas tout à fait, elle les termine. (A) Piège « quarterly » / « quarters ». (B) Reprend le mot « ready » mais parle de la personne, pas des chiffres.",
      },
    ],
  },
  {
    id: "p2-ch1",
    part: 2,
    level: "champion",
    theme: "rh",
    title: "Le remplaçant de M. Hughes",
    audio: [
      { speaker: "M", accent: "UK", text: "Who's going to replace Mr. Hughes while he's on leave?" },
    ],
    choiceVoice: { speaker: "W", accent: "US" },
    questions: [
      {
        id: "p2-ch1-q1",
        choices: ["He's leaving at five.", "They haven't announced it yet.", "In its original place."],
        answer: 1,
        skill: "reponse-indirecte",
        explanation:
          "Réponse type « je ne sais pas / pas encore décidé » : très fréquente comme bonne réponse en Part 2 niveau avancé. (A) Piège « leave » (congé) / « leaving » (partir). (C) Piège « replace » (remplacer) / « place » (endroit). Retiens : to be on leave = être en congé.",
      },
    ],
  },
  {
    id: "p2-ch2",
    part: 2,
    level: "champion",
    theme: "informatique",
    title: "Problème de VPN",
    audio: [
      { speaker: "W", accent: "UK", text: "I can't figure out how to connect to the new VPN." },
    ],
    choiceVoice: { speaker: "M", accent: "US" },
    questions: [
      {
        id: "p2-ch2-q1",
        choices: [
          "The IT team is sending a guide this afternoon.",
          "About twenty figures.",
          "Our connecting flight was canceled.",
        ],
        answer: 0,
        skill: "reponse-indirecte",
        explanation:
          "Ce n'est pas une question mais une affirmation (un problème). La bonne réponse propose une solution : l'équipe IT envoie un guide. (B) Piège : « figure out » (comprendre) / « figures » (chiffres). (C) Piège : « connect » / « connecting flight » (vol de correspondance).",
      },
    ],
  },
  {
    id: "p2-ch3",
    part: 2,
    level: "champion",
    theme: "contrats",
    title: "Le contrat est-il signé ?",
    audio: [{ speaker: "M", accent: "AU", text: "Do you know if the contract has been signed?" }],
    choiceVoice: { speaker: "W", accent: "UK" },
    questions: [
      {
        id: "p2-ch3-q1",
        choices: [
          "The sign is on the door.",
          "It contracted by two percent last year.",
          "Our lawyer is reviewing one last clause.",
        ],
        answer: 2,
        skill: "reponse-indirecte",
        explanation:
          "Réponse indirecte : si l'avocat revoit encore une clause, le contrat n'est PAS encore signé. (A) Piège « signed » / « sign » (panneau). (B) Piège « contract » (contrat) / « to contract » (se contracter, baisser) — un distracteur de niveau 900+.",
      },
    ],
  },
  {
    id: "p2-ch4",
    part: 2,
    level: "champion",
    theme: "marketing",
    title: "Reporter le lancement ?",
    audio: [
      { speaker: "W", accent: "US", text: "Why don't we postpone the product launch until March?" },
    ],
    choiceVoice: { speaker: "M", accent: "UK" },
    questions: [
      {
        id: "p2-ch4-q1",
        choices: [
          "The ads are already scheduled to run.",
          "Because the launch went well.",
          "Lunch is served at noon.",
        ],
        answer: 0,
        skill: "reponse-indirecte",
        explanation:
          "Attention : « Why don't we… ? » n'est PAS une demande de raison, c'est une SUGGESTION (« Et si on… ? »). La bonne réponse objecte : les pubs sont déjà programmées. (B) Tombe dans le piège « Why → Because ». (C) Piège sonore « launch » / « lunch ».",
      },
    ],
  },
];

// ---------------------------------------------------------------------
// PART 3 — Conversations (3 questions imprimées)
// ---------------------------------------------------------------------
const part3: Exercise[] = [
  {
    id: "p3-f1",
    part: 3,
    level: "foundation",
    theme: "informatique",
    title: "Le projecteur en panne",
    audio: [
      {
        speaker: "W",
        accent: "US",
        text: "Hi Daniel. The projector in Meeting Room 3 isn't working, and my presentation for the clients starts in twenty minutes.",
      },
      {
        speaker: "M",
        accent: "UK",
        text: "Oh no. The technician is out today, but Meeting Room 5 is free this morning. It has the same equipment.",
      },
      {
        speaker: "W",
        accent: "US",
        text: "That's great. Could you let the receptionist know, so she can send the clients there?",
      },
      { speaker: "M", accent: "UK", text: "Sure. I'll call her right away." },
    ],
    questions: [
      {
        id: "p3-f1-q1",
        prompt: "What problem does the woman mention?",
        choices: [
          "A client canceled a meeting.",
          "Some equipment is not working.",
          "A presentation file is missing.",
          "A room is too small.",
        ],
        answer: 1,
        skill: "comprehension-globale",
        explanation:
          "Elle dit : « The projector in Meeting Room 3 isn't working ». Au TOEIC, la bonne réponse REFORMULE : « projector » devient « some equipment ». (A) Les clients arrivent, ils n'ont rien annulé. (C) et (D) ne sont jamais mentionnés.",
      },
      {
        id: "p3-f1-q2",
        prompt: "What does the man suggest?",
        choices: [
          "Calling a technician",
          "Postponing the presentation",
          "Printing some handouts",
          "Using a different room",
        ],
        answer: 3,
        skill: "comprehension-detail",
        explanation:
          "Il propose la salle 5 : « Meeting Room 5 is free this morning. It has the same equipment. » (A) Piège : le technicien est mentionné, mais il est absent aujourd'hui. (B) et (C) ne sont pas évoqués.",
      },
      {
        id: "p3-f1-q3",
        prompt: "What will the man probably do next?",
        choices: [
          "Contact the receptionist",
          "Repair the projector",
          "Meet the clients",
          "Book a taxi",
        ],
        answer: 0,
        skill: "comprehension-detail",
        explanation:
          "La question « do next » se trouve presque toujours dans la DERNIÈRE réplique : « I'll call her right away » (her = the receptionist). « call » est reformulé en « contact ».",
      },
    ],
  },
  {
    id: "p3-f2",
    part: 3,
    level: "foundation",
    theme: "voyages",
    title: "Modifier une réservation d'hôtel",
    audio: [
      { speaker: "M", accent: "US", text: "Good afternoon, Lakeside Hotel. How can I help you?" },
      {
        speaker: "W",
        accent: "UK",
        text: "Hello. I'd like to change my reservation. I'm booked for two nights starting Friday, but my business trip has been extended until Monday.",
      },
      {
        speaker: "M",
        accent: "US",
        text: "Let me check. Yes, we have a room available for Sunday night as well. The rate is the same: one hundred and twenty dollars.",
      },
      {
        speaker: "W",
        accent: "UK",
        text: "Perfect. And could you also arrange an airport shuttle for Friday evening? My flight lands at seven.",
      },
      {
        speaker: "M",
        accent: "US",
        text: "Of course. I'll send you a confirmation e-mail with all the details.",
      },
    ],
    questions: [
      {
        id: "p3-f2-q1",
        prompt: "Why is the woman calling?",
        choices: [
          "To cancel a booking",
          "To complain about a room",
          "To extend her stay",
          "To ask about restaurant hours",
        ],
        answer: 2,
        skill: "comprehension-globale",
        explanation:
          "Elle veut modifier sa réservation car son voyage d'affaires est prolongé jusqu'à lundi : elle ajoute une nuit = « extend her stay ». (A) Elle ne l'annule pas, elle la modifie. (B) et (D) ne sont pas mentionnés.",
      },
      {
        id: "p3-f2-q2",
        prompt: "What does the man say about the rate?",
        choices: [
          "It includes breakfast.",
          "It has not changed.",
          "It is cheaper on weekends.",
          "It must be paid in advance.",
        ],
        answer: 1,
        skill: "comprehension-detail",
        explanation:
          "« The rate is the same » = le tarif n'a pas changé. Reformulation typique : « the same » → « has not changed ». Les autres options sont des détails plausibles mais jamais dits.",
      },
      {
        id: "p3-f2-q3",
        prompt: "What does the woman request?",
        choices: [
          "A late checkout",
          "A room upgrade",
          "A wake-up call",
          "A transportation service",
        ],
        answer: 3,
        skill: "comprehension-detail",
        explanation:
          "« Could you also arrange an airport shuttle? » → une navette = « a transportation service ». Le TOEIC remplace souvent le mot précis (shuttle) par une catégorie générale (transportation).",
      },
    ],
  },
  {
    id: "p3-c1",
    part: 3,
    level: "challenger",
    theme: "rh",
    title: "Recrutement d'un coordinateur logistique",
    audio: [
      {
        speaker: "W",
        accent: "UK",
        text: "Mark, have you had a chance to look at the applications for the logistics coordinator position?",
      },
      {
        speaker: "M",
        accent: "US",
        text: "I have. Honestly, only two candidates have experience with international shipping, and that's essential for this role.",
      },
      {
        speaker: "W",
        accent: "UK",
        text: "Hmm. Then maybe we should extend the job posting for another week.",
      },
      {
        speaker: "M",
        accent: "US",
        text: "That's exactly what I was going to say. I'll also ask our recruitment agency in Rotterdam to share the ad.",
      },
      {
        speaker: "W",
        accent: "UK",
        text: "Good idea. In the meantime, let's invite the two qualified candidates for interviews on Thursday.",
      },
    ],
    questions: [
      {
        id: "p3-c1-q1",
        prompt: "What position are the speakers discussing?",
        choices: [
          "Sales representative",
          "Recruitment agent",
          "Logistics coordinator",
          "Warehouse manager",
        ],
        answer: 2,
        skill: "comprehension-globale",
        explanation:
          "Dès la première réplique : « the applications for the logistics coordinator position ». (B) « recruitment agency » est mentionnée, mais ce n'est pas le poste à pourvoir : piège du mot entendu.",
      },
      {
        id: "p3-c1-q2",
        prompt: "What does the man mean when he says, \"That's exactly what I was going to say\"?",
        choices: [
          "He has already contacted some candidates.",
          "He agrees with the woman's suggestion.",
          "He wants to speak first at the meeting.",
          "He misunderstood the question.",
        ],
        answer: 1,
        skill: "intention-locuteur",
        explanation:
          "Question d'intention : la femme propose de prolonger l'annonce, il répond qu'il allait dire exactement la même chose → il est d'accord. Pour ce type de question, réécoute toujours la phrase AVANT la citation : c'est elle qui donne le sens.",
      },
      {
        id: "p3-c1-q3",
        prompt: "What will happen on Thursday?",
        choices: [
          "A job ad will be posted.",
          "Interviews will take place.",
          "An agency will visit the office.",
          "A shipment will arrive.",
        ],
        answer: 1,
        skill: "comprehension-detail",
        explanation:
          "« Let's invite the two qualified candidates for interviews on Thursday » → des entretiens auront lieu jeudi. (A) L'annonce est déjà en ligne, elle sera prolongée. (D) « shipping » est un critère du poste, pas une livraison.",
      },
    ],
  },
  {
    id: "p3-c2",
    part: 3,
    level: "challenger",
    theme: "finance",
    title: "Budget du salon de Francfort (3 voix)",
    audio: [
      {
        speaker: "W",
        accent: "US",
        text: "Okay, let's talk about the Frankfurt trade fair. Raj, Tom, where are we on the budget?",
      },
      {
        speaker: "M",
        accent: "UK",
        name: "Raj",
        text: "The booth rental came in higher than expected. It's about fifteen percent over what we planned.",
      },
      {
        speaker: "M",
        accent: "US",
        name: "Tom",
        text: "Right, but we saved quite a bit on flights by booking early, so overall we're only slightly over budget.",
      },
      {
        speaker: "W",
        accent: "US",
        text: "Okay. Then let's cut the printed brochures and use tablets at the booth instead. Tom, could you check if we can rent tablets locally?",
      },
      {
        speaker: "M",
        accent: "US",
        name: "Tom",
        text: "Sure. I'll contact the event organizers this afternoon.",
      },
    ],
    questions: [
      {
        id: "p3-c2-q1",
        prompt: "What event are the speakers preparing for?",
        choices: [
          "A trade fair",
          "A product launch",
          "A training session",
          "A shareholders' meeting",
        ],
        answer: 0,
        skill: "comprehension-globale",
        explanation:
          "« the Frankfurt trade fair » = un salon professionnel. Le mot « booth » (stand) confirme le contexte. Conversation à 3 voix : repère bien qui dit quoi (Raj = coûts du stand, Tom = vols).",
      },
      {
        id: "p3-c2-q2",
        prompt: "According to Raj, what cost more than expected?",
        choices: ["Flights", "Hotel rooms", "Booth rental", "Brochures"],
        answer: 2,
        skill: "comprehension-detail",
        explanation:
          "Raj : « The booth rental came in higher than expected ». (A) Piège : les vols sont mentionnés par Tom, mais ils ont permis d'ÉCONOMISER (« we saved quite a bit on flights »).",
      },
      {
        id: "p3-c2-q3",
        prompt: "What does the woman suggest?",
        choices: [
          "Canceling the trip",
          "Asking for a larger budget",
          "Booking flights earlier",
          "Replacing printed materials with tablets",
        ],
        answer: 3,
        skill: "comprehension-detail",
        explanation:
          "« Let's cut the printed brochures and use tablets at the booth instead » → remplacer les supports imprimés par des tablettes. (C) Les vols ont DÉJÀ été réservés tôt : c'est du passé, pas une suggestion.",
      },
    ],
  },
  {
    id: "p3-ch1",
    part: 3,
    level: "champion",
    theme: "informatique",
    title: "Changer d'offre de stockage (graphique)",
    graphic: {
      caption: "Cloud Storage Plans",
      headers: ["Plan", "Storage", "Monthly price"],
      rows: [
        ["Basic", "500 GB", "$40"],
        ["Team", "2 TB", "$95"],
        ["Business", "5 TB", "$180"],
        ["Enterprise", "Unlimited", "$310"],
      ],
    },
    audio: [
      {
        speaker: "M",
        accent: "US",
        text: "Priya, our cloud storage is almost full. The design team uploads so many large video files now.",
      },
      {
        speaker: "W",
        accent: "UK",
        text: "I noticed that too. We're on the Team plan, right? We could move up one level, but I doubt it would be enough by the end of the year.",
      },
      {
        speaker: "M",
        accent: "US",
        text: "Agreed. Let's skip that one and go straight to the plan with unlimited storage. The price difference is worth it if we avoid another migration in six months.",
      },
      {
        speaker: "W",
        accent: "UK",
        text: "Fine, but Finance will want a justification. Could you put together our usage figures for the past quarter before Friday?",
      },
      {
        speaker: "M",
        accent: "US",
        text: "I'll pull the data from the admin console this afternoon.",
      },
    ],
    questions: [
      {
        id: "p3-ch1-q1",
        prompt: "What problem are the speakers discussing?",
        choices: [
          "A video file was deleted.",
          "Their storage space is running out.",
          "A software license has expired.",
          "The design team missed a deadline.",
        ],
        answer: 1,
        skill: "comprehension-globale",
        explanation:
          "« Our cloud storage is almost full » est reformulé en « storage space is running out ». (A) et (D) reprennent des mots entendus (video files, design team) dans un faux contexte.",
      },
      {
        id: "p3-ch1-q2",
        prompt: "Look at the graphic. How much will the company most likely pay per month?",
        choices: ["$40", "$95", "$180", "$310"],
        answer: 3,
        skill: "graphique",
        explanation:
          "Raisonnement en 2 temps : ils sont sur « Team » ; monter d'un niveau = « Business », mais il dit « skip that one » et choisit le stockage illimité → « Enterprise » = 310 $. (B) 95 $ est l'offre actuelle, (C) 180 $ est celle qu'ils écartent : pièges classiques des questions graphiques.",
      },
      {
        id: "p3-ch1-q3",
        prompt: "What does the woman ask the man to do?",
        choices: [
          "Contact a vendor",
          "Prepare some usage data",
          "Delete old files",
          "Train the design team",
        ],
        answer: 1,
        skill: "comprehension-detail",
        explanation:
          "« Could you put together our usage figures for the past quarter? » → préparer des données d'utilisation. « put together » = compiler, rassembler (phrasal verb fréquent au TOEIC).",
      },
    ],
  },
  {
    id: "p3-ch2",
    part: 3,
    level: "champion",
    theme: "logistique",
    title: "Retard de cartes électroniques",
    audio: [
      {
        speaker: "W",
        accent: "US",
        text: "Kenji, the supplier in Busan just told me our order of circuit boards won't ship until the twentieth.",
      },
      {
        speaker: "M",
        accent: "UK",
        text: "The twentieth? The assembly line in Monterrey needs them by the eighteenth at the latest.",
      },
      {
        speaker: "W",
        accent: "US",
        text: "I know. They offered to send half the order by air on the twelfth, but we'd have to cover the extra freight costs.",
      },
      {
        speaker: "M",
        accent: "UK",
        text: "Well, it's either that or shutting down the line for several days.",
      },
      {
        speaker: "W",
        accent: "US",
        text: "Right. I'll confirm the air shipment, then. Could you let the plant manager know about the new schedule?",
      },
      { speaker: "M", accent: "UK", text: "I'll call her as soon as we hang up." },
    ],
    questions: [
      {
        id: "p3-ch2-q1",
        prompt: "In which industry do the speakers most likely work?",
        choices: [
          "Electronics manufacturing",
          "Food distribution",
          "Real estate",
          "Tourism",
        ],
        answer: 0,
        skill: "inference",
        explanation:
          "Question d'inférence : « circuit boards » (cartes électroniques) + « assembly line » (chaîne de montage) → fabrication électronique. Aucun mot de la réponse n'est prononcé : il faut déduire à partir des indices.",
      },
      {
        id: "p3-ch2-q2",
        prompt:
          "What does the man imply when he says, \"it's either that or shutting down the line for several days\"?",
        choices: [
          "The supplier should pay the extra costs.",
          "A new supplier should be found.",
          "Paying for air freight is the better option.",
          "The plant will close permanently.",
        ],
        answer: 2,
        skill: "intention-locuteur",
        explanation:
          "Il compare deux options : payer le fret aérien OU arrêter la chaîne plusieurs jours. Sous-entendu : le fret aérien est le moindre mal. La femme confirme juste après (« I'll confirm the air shipment »). (D) « permanently » contredit « for several days ».",
      },
      {
        id: "p3-ch2-q3",
        prompt: "What will the man most likely do next?",
        choices: [
          "Visit the supplier",
          "Cancel the order",
          "Calculate freight costs",
          "Contact a plant manager",
        ],
        answer: 3,
        skill: "comprehension-detail",
        explanation:
          "« Could you let the plant manager know…? » — « I'll call her as soon as we hang up. » → il va contacter la directrice de l'usine. « hang up » = raccrocher.",
      },
    ],
  },
];

// ---------------------------------------------------------------------
// PART 4 — Talks (annonces, messages, discours)
// ---------------------------------------------------------------------
const part4: Exercise[] = [
  {
    id: "p4-f1",
    part: 4,
    level: "foundation",
    theme: "annonces",
    title: "Annonce à l'aéroport",
    audio: [
      {
        speaker: "W",
        accent: "US",
        text: "Attention, passengers on Skyline Airways flight two-oh-seven to Toronto. Due to a technical inspection of the aircraft, this flight will now depart from Gate 14 instead of Gate 9. The new departure time is 4:45 P.M. Passengers holding connecting tickets in Toronto should speak to an agent at the service desk near Gate 12. We apologize for the inconvenience and thank you for your patience.",
      },
    ],
    questions: [
      {
        id: "p4-f1-q1",
        prompt: "Where is the announcement being made?",
        choices: ["On a train", "In an airport", "At a hotel", "On a ship"],
        answer: 1,
        skill: "comprehension-globale",
        explanation:
          "« passengers », « flight », « Gate 14 », « aircraft » → on est dans un aéroport. Les premiers mots d'une annonce suffisent souvent pour répondre à la question du lieu.",
      },
      {
        id: "p4-f1-q2",
        prompt: "What has changed about the flight?",
        choices: ["The destination", "The airline", "The ticket price", "The departure gate"],
        answer: 3,
        skill: "comprehension-detail",
        explanation:
          "« will now depart from Gate 14 instead of Gate 9 » → la porte d'embarquement a changé (l'heure aussi, mais elle ne fait pas partie des choix). La destination (Toronto) reste la même.",
      },
      {
        id: "p4-f1-q3",
        prompt: "What should passengers with connecting flights do?",
        choices: [
          "Visit a service desk",
          "Go to Gate 9",
          "Call the airline",
          "Check their e-mail",
        ],
        answer: 0,
        skill: "comprehension-detail",
        explanation:
          "« Passengers holding connecting tickets… should speak to an agent at the service desk near Gate 12 ». (B) Gate 9 est l'ANCIENNE porte : piège du nombre entendu.",
      },
    ],
  },
  {
    id: "p4-f2",
    part: 4,
    level: "foundation",
    theme: "service-client",
    title: "Message vocal d'un fournisseur",
    audio: [
      {
        speaker: "M",
        accent: "UK",
        text: "Hello, this message is for Ms. Laura Pierce. This is Gavin from Brightline Office Furniture. I'm calling about the twelve desk chairs you ordered last week. Unfortunately, the gray model is out of stock until next month. However, we have the same chair in dark blue, and we can deliver it this Friday at no extra cost. Please call me back at 555-0143 before Wednesday to let me know which option you prefer. Thank you.",
      },
    ],
    questions: [
      {
        id: "p4-f2-q1",
        prompt: "Why is the speaker calling?",
        choices: [
          "To confirm a payment",
          "To schedule a meeting",
          "To report a stock problem",
          "To advertise a sale",
        ],
        answer: 2,
        skill: "comprehension-globale",
        explanation:
          "« the gray model is out of stock until next month » → problème de stock. Le but d'un message vocal se trouve en général juste après la présentation de l'interlocuteur.",
      },
      {
        id: "p4-f2-q2",
        prompt: "What does the speaker offer?",
        choices: [
          "A discount on a future order",
          "A product in a different color",
          "Free installation",
          "A full refund",
        ],
        answer: 1,
        skill: "comprehension-detail",
        explanation:
          "« we have the same chair in dark blue » → même chaise, autre couleur. « at no extra cost » concerne la livraison du modèle bleu, ce n'est ni une remise (A) ni un remboursement (D).",
      },
      {
        id: "p4-f2-q3",
        prompt: "What is the listener asked to do by Wednesday?",
        choices: [
          "Visit a store",
          "Return the chairs",
          "Send a deposit",
          "Return the speaker's call",
        ],
        answer: 3,
        skill: "comprehension-detail",
        explanation:
          "« Please call me back… before Wednesday » = rappeler. Attention au double sens de « return » : « return a call » = rappeler, alors que (B) « return the chairs » = renvoyer les chaises.",
      },
    ],
  },
  {
    id: "p4-c1",
    part: 4,
    level: "challenger",
    theme: "rh",
    title: "Nouvelle politique de déplacements",
    audio: [
      {
        speaker: "W",
        accent: "US",
        text: "Good morning, everyone. Before we start today's meeting, I want to tell you about a change to our travel expense policy. Starting next month, all hotel bookings must be made through our new online platform, TravelDesk. Bookings made elsewhere will no longer be reimbursed unless your manager approves them in advance. I know some of you prefer booking directly with hotels. Believe me, so did I. But the platform gives us corporate rates that should cut our travel costs by about twenty percent. Sophie from Finance will hold a short training session on Thursday at two, and I strongly encourage you to attend.",
      },
    ],
    questions: [
      {
        id: "p4-c1-q1",
        prompt: "What is the main topic of the talk?",
        choices: [
          "A new hotel partnership",
          "A change in a company policy",
          "A budget increase",
          "A staff promotion",
        ],
        answer: 1,
        skill: "comprehension-globale",
        explanation:
          "« I want to tell you about a change to our travel expense policy » : le sujet est annoncé dès le début. (A) Les hôtels sont mentionnés, mais il n'y a pas de partenariat avec un hôtel particulier.",
      },
      {
        id: "p4-c1-q2",
        prompt: "Why does the speaker say, \"Believe me, so did I\"?",
        choices: [
          "To show that she understands the listeners' habits",
          "To announce her resignation",
          "To complain about the new platform",
          "To correct a mistake she made",
        ],
        answer: 0,
        skill: "intention-locuteur",
        explanation:
          "Juste avant : « some of you prefer booking directly with hotels ». « So did I » = « moi aussi (je le faisais) ». Elle montre qu'elle comprend leurs habitudes avant de justifier le changement. (C) Elle défend la plateforme, elle ne s'en plaint pas.",
      },
      {
        id: "p4-c1-q3",
        prompt: "What will happen on Thursday?",
        choices: [
          "Reimbursements will be paid.",
          "A manager will approve bookings.",
          "A training session will be held.",
          "A new hotel will open.",
        ],
        answer: 2,
        skill: "comprehension-detail",
        explanation:
          "« Sophie from Finance will hold a short training session on Thursday at two » → une formation aura lieu. « hold a session » = organiser / tenir une séance.",
      },
    ],
  },
  {
    id: "p4-c2",
    part: 4,
    level: "challenger",
    theme: "finance",
    title: "Flash éco à la radio",
    audio: [
      {
        speaker: "M",
        accent: "UK",
        text: "And now for local business news. Greenfield Foods announced yesterday that it will open a new distribution center just outside Riverside next spring. The facility is expected to create around three hundred jobs, mainly in warehousing and transportation. A company spokesperson said the location was chosen because of its direct access to the highway and the regional rail line. Recruitment will begin in January, and Greenfield plans to hold an information session at the Riverside Community Center on December fifteenth. Up next: the weekend weather forecast.",
      },
    ],
    questions: [
      {
        id: "p4-c2-q1",
        prompt: "What did Greenfield Foods announce?",
        choices: [
          "A merger with a competitor",
          "The closure of a factory",
          "A new line of products",
          "The opening of a new facility",
        ],
        answer: 3,
        skill: "comprehension-globale",
        explanation:
          "« it will open a new distribution center » → ouverture d'un nouveau site. « facility » (installation, site) est un mot clé du TOEIC qui reprend souvent « center », « plant » ou « warehouse ».",
      },
      {
        id: "p4-c2-q2",
        prompt: "According to the speaker, why was the location chosen?",
        choices: [
          "Its low rental costs",
          "Its access to transportation",
          "Support from the local government",
          "Its proximity to farms",
        ],
        answer: 1,
        skill: "comprehension-detail",
        explanation:
          "« because of its direct access to the highway and the regional rail line » → autoroute + train = accès aux transports. Les autres raisons sont plausibles pour une entreprise alimentaire, mais jamais citées.",
      },
      {
        id: "p4-c2-q3",
        prompt: "What will listeners most likely hear next?",
        choices: ["A traffic report", "An interview", "A weather forecast", "Sports news"],
        answer: 2,
        skill: "comprehension-detail",
        explanation:
          "La dernière phrase l'annonce : « Up next: the weekend weather forecast ». « Up next » = « à suivre ». Les questions sur la suite sont presque toujours dans les dernières secondes.",
      },
    ],
  },
  {
    id: "p4-ch1",
    part: 4,
    level: "champion",
    theme: "annonces",
    title: "Changement de programme au congrès (graphique)",
    graphic: {
      caption: "Logistics Innovation Summit — Day 2 (printed program)",
      headers: ["Time", "Session", "Room"],
      rows: [
        ["9:00", "Keynote: Supply Chain Resilience", "Hall A"],
        ["10:30", "Workshop: Data-Driven Forecasting", "Room 204"],
        ["1:00", "Panel: Sustainable Packaging", "Room 310"],
        ["3:00", "Case Study: Last-Mile Delivery", "Room 115"],
      ],
    },
    audio: [
      {
        speaker: "W",
        accent: "UK",
        text: "Good morning, and welcome to the second day of the Logistics Innovation Summit. Just a couple of quick updates before we begin. First, the speaker for the afternoon panel on sustainable packaging, Dr. Elena Ruiz, has been delayed by a flight cancellation, so that session will swap time slots with the case study on last-mile delivery. Your printed programs don't reflect this change, so please check the app for the latest information. Second, lunch today will be served on the terrace rather than in the main dining room, weather permitting, of course. And finally, if you haven't picked up your certificate of attendance, the registration team will be handing them out at the end of the day.",
      },
    ],
    questions: [
      {
        id: "p4-ch1-q1",
        prompt: "Why has a session been rescheduled?",
        choices: [
          "A room is being renovated.",
          "A speaker's travel was disrupted.",
          "Attendance was lower than expected.",
          "Some equipment failed.",
        ],
        answer: 1,
        skill: "comprehension-detail",
        explanation:
          "« Dr. Elena Ruiz has been delayed by a flight cancellation » → son voyage a été perturbé. « disrupted » reformule « delayed by a flight cancellation ».",
      },
      {
        id: "p4-ch1-q2",
        prompt: "Look at the graphic. At what time will the panel on sustainable packaging now begin?",
        choices: ["9:00", "10:30", "1:00", "3:00"],
        answer: 3,
        skill: "graphique",
        explanation:
          "Le panel était prévu à 1:00 ; il « swap time slots » (échange ses créneaux) avec l'étude de cas de 3:00 → il commence désormais à 3:00. (C) 1:00 est l'horaire IMPRIMÉ, justement celui qui n'est plus valable.",
      },
      {
        id: "p4-ch1-q3",
        prompt: "What does the speaker imply about lunch?",
        choices: [
          "It may be served indoors if the weather is bad.",
          "It will be shorter than usual.",
          "It is not included in the registration fee.",
          "It will start later than planned.",
        ],
        answer: 0,
        skill: "inference",
        explanation:
          "« weather permitting » = si le temps le permet. Sous-entendu : s'il pleut, le déjeuner restera à l'intérieur (dans la salle principale). Expression à connaître pour le niveau 900+.",
      },
    ],
  },
  {
    id: "p4-ch2",
    part: 4,
    level: "champion",
    theme: "contrats",
    title: "Perte d'un client majeur",
    audio: [
      {
        speaker: "M",
        accent: "US",
        text: "Thanks for joining this call on short notice. As you've probably heard, our biggest client, Norvale Retail, has decided not to renew its contract when it expires in June. That account represents almost a third of our revenue, so I won't pretend this isn't serious. That said, we've been here before. In 2019, we lost two major accounts in the same quarter, and within eighteen months we'd replaced them both. Over the next two weeks, each regional director will present a plan to win at least three new mid-sized clients. I'd also like the product team to fast-track the inventory analytics tool, since several prospects have already asked about it. We'll reconvene on the twenty-first to review progress.",
      },
    ],
    questions: [
      {
        id: "p4-ch2-q1",
        prompt: "What is the purpose of the call?",
        choices: [
          "To announce a merger",
          "To discuss the loss of a client",
          "To introduce a new director",
          "To celebrate record revenue",
        ],
        answer: 1,
        skill: "comprehension-globale",
        explanation:
          "« Norvale Retail has decided not to renew its contract » → l'entreprise perd son plus gros client. (D) « revenue » est prononcé, mais pour dire que ce client représente un tiers du chiffre d'affaires.",
      },
      {
        id: "p4-ch2-q2",
        prompt: "Why does the speaker say, \"we've been here before\"?",
        choices: [
          "To suggest that the company can recover",
          "To complain about a past decision",
          "To remind listeners of an office location",
          "To explain why a contract was canceled",
        ],
        answer: 0,
        skill: "intention-locuteur",
        explanation:
          "Il enchaîne : en 2019, ils avaient perdu deux gros clients et les avaient remplacés en 18 mois. « We've been here before » = « on a déjà vécu ça » → message rassurant : on peut s'en remettre. (C) Piège littéral : « here » n'est pas un lieu.",
      },
      {
        id: "p4-ch2-q3",
        prompt: "Why does the speaker want to speed up the development of a product?",
        choices: [
          "A competitor has launched a similar tool.",
          "Norvale Retail requested it.",
          "Potential clients have shown interest in it.",
          "The product team has extra staff.",
        ],
        answer: 2,
        skill: "comprehension-detail",
        explanation:
          "« fast-track the inventory analytics tool, since several prospects have already asked about it » → des prospects (= potential clients) s'y intéressent. « fast-track » = accélérer. (B) Norvale part, ce n'est pas lui qui le demande.",
      },
    ],
  },
];

export const listeningExercises: Exercise[] = [...part1, ...part2, ...part3, ...part4];
