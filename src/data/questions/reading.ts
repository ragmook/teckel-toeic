import type { Exercise, Question, Level, Theme } from "../../lib/types";

// =====================================================================
// READING — Parts 5 à 7
// Exercices originaux rédigés au format ETS (aucune question officielle copiée).
// =====================================================================

// ---------------------------------------------------------------------
// PART 5 — Incomplete Sentences
// ---------------------------------------------------------------------
function p5(
  id: string,
  level: Level,
  theme: Theme,
  title: string,
  q: Omit<Question, "id">,
): Exercise {
  return { id, part: 5, level, theme, title, questions: [{ id: `${id}-q1`, ...q }] };
}

const part5: Exercise[] = [
  // ----- Fondations -----
  p5("p5-f1", "foundation", "reunions", "Futur et repère de temps", {
    prompt: "Ms. Patel ------- the results of the customer survey at next Monday's meeting.",
    choices: ["present", "presented", "will present", "presenting"],
    answer: 2,
    skill: "temps-verbaux",
    explanation:
      "« at next Monday's meeting » situe l'action dans le FUTUR → « will present ». (A) « present » ne s'accorde pas avec « Ms. Patel » (il faudrait « presents »). (B) Le passé contredit « next Monday ». (D) Une forme en -ing seule n'est pas un verbe conjugué : il faudrait « is presenting ».",
  }),
  p5("p5-f2", "foundation", "finance", "Date limite", {
    prompt: "Please submit your travel receipts ------- Friday so that Accounting can process them.",
    choices: ["until", "by", "since", "at"],
    answer: 1,
    skill: "prepositions",
    explanation:
      "« by » + date = « au plus tard / d'ici » : c'est la préposition des échéances. (A) « until » = « jusqu'à » pour une action qui DURE (« The office is open until Friday ») ; « submit » est ponctuel. (C) « since » = « depuis », avec le present perfect. (D) « at » s'utilise avec une heure (at 5 P.M.), pas avec un jour.",
  }),
  p5("p5-f3", "foundation", "service-client", "Adverbe devant un adjectif", {
    prompt: "Mr. Lee was ------- satisfied with the quality of the samples.",
    choices: ["complete", "completion", "completed", "completely"],
    answer: 3,
    skill: "famille-de-mots",
    explanation:
      "On cherche un mot qui modifie l'adjectif « satisfied » → un ADVERBE : « completely ». Astuce : devant un adjectif ou un participe, presque toujours un adverbe en -ly. (A) adjectif, (B) nom, (C) participe passé : aucun ne peut modifier un adjectif.",
  }),
  p5("p5-f4", "foundation", "rh", "Déterminant possessif", {
    prompt: "All employees must wear ------- identification badges inside the building.",
    choices: ["their", "they", "them", "theirs"],
    answer: 0,
    skill: "pronoms",
    explanation:
      "Devant un nom (« badges »), il faut un déterminant possessif : « their ». (B) « they » est sujet. (C) « them » est complément (« wear them »). (D) « theirs » est un pronom possessif qui REMPLACE le nom (« the badges are theirs ») : il ne peut pas être suivi d'un nom.",
  }),
  p5("p5-f5", "foundation", "bureau", "Comparatif", {
    prompt: "The conference room on the third floor is ------- than the one on the first floor.",
    choices: ["large", "largest", "larger", "more large"],
    answer: 2,
    skill: "comparatifs",
    explanation:
      "« than » appelle un COMPARATIF. « large » est un adjectif court → « larger ». (D) « more large » est incorrect : « more » s'utilise avec les adjectifs longs (more expensive). (B) « largest » est un superlatif (the largest).",
  }),
  p5("p5-f6", "foundation", "informatique", "Connecteur d'opposition", {
    prompt: "The new software is easy to use, ------- it does not work on older computers.",
    choices: ["so", "because", "or", "but"],
    answer: 3,
    skill: "connecteurs",
    explanation:
      "Les deux idées s'opposent (facile à utiliser / ne marche pas sur les vieux ordinateurs) → « but ». (A) « so » exprime une conséquence et (B) « because » une cause : les deux créent un lien logique absurde. (C) « or » propose une alternative.",
  }),
  p5("p5-f7", "foundation", "rh", "Since ou for ?", {
    prompt: "Ms. Garcia has worked in the finance department ------- 2019.",
    choices: ["for", "since", "during", "ago"],
    answer: 1,
    skill: "prepositions",
    explanation:
      "Present perfect + point de départ (une date) → « since 2019 ». (A) « for » + DURÉE (for six years). (C) « during » + période (during the meeting). (D) « ago » s'utilise avec le prétérit et une durée (six years ago).",
  }),
  p5("p5-f8", "foundation", "service-client", "Mot de vocabulaire proche", {
    prompt: "Customers can return any item within 30 days if they keep the -------.",
    choices: ["receipt", "receive", "recipe", "receiving"],
    answer: 0,
    skill: "vocabulaire",
    explanation:
      "Après « the », il faut un nom : « receipt » = le reçu, le ticket de caisse. (C) Piège ! « recipe » est aussi un nom mais signifie « recette de cuisine ». (B) « receive » est un verbe et (D) « receiving » une forme verbale.",
  }),

  // ----- Challenger -----
  p5("p5-c1", "challenger", "informatique", "Present perfect avec since", {
    prompt:
      "Since joining the company three years ago, Ms. Ortiz ------- two major software projects.",
    choices: ["leads", "is leading", "had led", "has led"],
    answer: 3,
    skill: "temps-verbaux",
    explanation:
      "« Since joining… » relie le passé au présent → PRESENT PERFECT : « has led ». (A) Le présent simple ne marche pas avec « since ». (C) « had led » (past perfect) exige un autre repère passé (« By 2020, she had led… »). (B) Le présent continu décrit une action en cours, pas un bilan.",
  }),
  p5("p5-c2", "challenger", "finance", "Adjectif devant un nom", {
    prompt:
      "The board of directors approved the merger after a ------- review of the financial statements.",
    choices: ["care", "careful", "carefully", "carefulness"],
    answer: 1,
    skill: "famille-de-mots",
    explanation:
      "Entre l'article « a » et le nom « review », il faut un ADJECTIF : « careful ». (C) « carefully » est un adverbe : il modifie un verbe, pas un nom. (A) et (D) sont des noms.",
  }),
  p5("p5-c3", "challenger", "rh", "-ed ou -ing ?", {
    prompt:
      "Applicants who are ------- in the position should send a cover letter to the Human Resources Department.",
    choices: ["interesting", "interest", "interested", "interestingly"],
    answer: 2,
    skill: "famille-de-mots",
    explanation:
      "Une personne qui ressent de l'intérêt est « interested (in) ». « interesting » décrit ce qui PROVOQUE l'intérêt (an interesting position). Même logique : bored / boring, satisfied / satisfying. (B) nom, (D) adverbe.",
  }),
  p5("p5-c4", "challenger", "logistique", "Due to + nom", {
    prompt: "The shipment was delayed ------- severe weather conditions in the region.",
    choices: ["due to", "because", "although", "despite"],
    answer: 0,
    skill: "connecteurs",
    explanation:
      "Après le blanc vient un groupe NOMINAL (severe weather conditions) qui exprime une cause → « due to ». (B) « because » doit être suivi d'une proposition (sujet + verbe) ; il faudrait « because of ». (C) « although » introduit une proposition d'opposition. (D) « despite » exprime l'opposition, illogique ici.",
  }),
  p5("p5-c5", "challenger", "reunions", "Phrasal verb : reporter", {
    prompt:
      "Ms. Kim asked her assistant to ------- the meeting until the regional manager returns from Seoul.",
    choices: ["put on", "put up", "put off", "put out"],
    answer: 2,
    skill: "phrasal-verbs",
    explanation:
      "« put off » = reporter, remettre à plus tard (synonyme : postpone). « until the regional manager returns » confirme l'idée de report. (A) « put on » = mettre (un vêtement) / organiser (un spectacle). (B) « put up » = afficher / héberger. (D) « put out » = éteindre.",
  }),
  p5("p5-c6", "challenger", "finance", "Adverbe qui modifie un verbe", {
    prompt: "The figures in the annual report must be checked ------- before they are published.",
    choices: ["thorough", "thoroughness", "more thorough", "thoroughly"],
    answer: 3,
    skill: "famille-de-mots",
    explanation:
      "Le blanc suit le verbe passif « be checked » : on décrit COMMENT on vérifie → adverbe « thoroughly » (minutieusement). (A) et (C) sont des adjectifs, (B) un nom.",
  }),
  p5("p5-c7", "challenger", "rh", "Pronom relatif complément", {
    prompt:
      "The candidate ------- we interviewed yesterday has ten years of experience in logistics.",
    choices: ["whose", "whom", "which", "what"],
    answer: 1,
    skill: "pronoms",
    explanation:
      "L'antécédent est une PERSONNE (the candidate) et elle est COMPLÉMENT du verbe (we interviewed him) → « whom ». (A) « whose » exprime la possession et doit être suivi d'un nom. (C) « which » s'emploie pour les choses. (D) « what » ne suit jamais un nom.",
  }),
  p5("p5-c8", "challenger", "service-client", "Not only… but also", {
    prompt:
      "Our new delivery service is not only faster ------- more affordable than the previous one.",
    choices: ["but also", "and", "as well", "or"],
    answer: 0,
    skill: "connecteurs",
    explanation:
      "Corrélation obligatoire : « not only… but also… ». Repère toujours le premier élément (not only, both, either, neither) : il impose le second (but also, and, or, nor).",
  }),

  // ----- Championne -----
  p5("p5-ch1", "champion", "logistique", "Conditionnel passé avec inversion", {
    prompt:
      "Had the supplier notified us earlier, we ------- the production schedule in time.",
    choices: ["would adjust", "will have adjusted", "had adjusted", "would have adjusted"],
    answer: 3,
    skill: "subjonctif-conditionnel",
    explanation:
      "« Had the supplier notified us » = « If the supplier had notified us » (inversion formelle). Condition irréelle dans le passé → conditionnel passé : « would have adjusted ». (A) est le conditionnel présent (2e type). (C) « had adjusted » se met dans la condition, pas dans la principale.",
  }),
  p5("p5-ch2", "champion", "finance", "Subjonctif après insist that", {
    prompt:
      "The CEO insisted that every department ------- its budget proposal by the end of the month.",
    choices: ["submits", "submit", "submitted", "will submit"],
    answer: 1,
    skill: "subjonctif-conditionnel",
    explanation:
      "Après les verbes d'exigence (insist, require, recommend, request, suggest that…), l'anglais formel utilise le SUBJONCTIF = la base verbale sans -s : « every department submit ». C'est la forme attendue au TOEIC, même avec un sujet singulier. (A) porte le -s de l'indicatif. (C) et (D) changent le temps.",
  }),
  p5("p5-ch3", "champion", "rh", "Regardless of", {
    prompt:
      "The new policy applies to all full-time staff, ------- of their length of service.",
    choices: ["despite", "even though", "regardless", "nevertheless"],
    answer: 2,
    skill: "connecteurs",
    explanation:
      "« regardless of » = indépendamment de, quel que soit. Le « of » après le blanc est l'indice clé. (A) « despite » ne prend jamais « of ». (B) « even though » introduit une proposition. (D) « nevertheless » est un adverbe de liaison (« Néanmoins, … »).",
  }),
  p5("p5-ch4", "champion", "contrats", "Renforcer un superlatif", {
    prompt:
      "Ms. Brennan's proposal was ------- the most comprehensive of all the submissions the committee received.",
    choices: ["by far", "very", "so", "too"],
    answer: 0,
    skill: "comparatifs",
    explanation:
      "Pour renforcer un SUPERLATIF, on utilise « by far » (de loin) ou « easily ». (B) « very » modifie un adjectif simple (very comprehensive), pas « the most ». (C) « so » et (D) « too » ne peuvent pas précéder un superlatif.",
  }),
  p5("p5-ch5", "champion", "finance", "Collocation : yield savings", {
    prompt:
      "The merger is expected to ------- significant savings, particularly in procurement and logistics.",
    choices: ["result", "yield", "occur", "comply"],
    answer: 1,
    skill: "vocabulaire",
    explanation:
      "« yield » = produire, générer (des économies, des résultats). Il est transitif : « yield savings ». (A) « result » demande « in » (result IN savings). (C) « occur » est intransitif (ne peut pas avoir de complément). (D) « comply » demande « with » (comply with a rule).",
  }),
  p5("p5-ch6", "champion", "contrats", "Notwithstanding + nom", {
    prompt:
      "------- the unexpected rise in material costs, the contractor completed the renovation within budget.",
    choices: ["Although", "However", "Even if", "Notwithstanding"],
    answer: 3,
    skill: "connecteurs",
    explanation:
      "Le blanc est suivi d'un GROUPE NOMINAL et exprime une concession (malgré la hausse des coûts) → « Notwithstanding » = « despite », registre formel. (A) « Although » et (C) « Even if » doivent être suivis d'une proposition (sujet + verbe). (B) « However » ne peut pas introduire un nom de cette façon.",
  }),
  p5("p5-ch7", "champion", "finance", "Inversion après Only after", {
    prompt:
      "Only after the auditors had reviewed every transaction ------- the final report to the shareholders.",
    choices: ["the firm released", "released the firm", "did the firm release", "the firm did release"],
    answer: 2,
    skill: "temps-verbaux",
    explanation:
      "Quand une phrase commence par une expression restrictive (Only after, Not until, Never, Rarely…), la principale prend une INVERSION de type question : auxiliaire + sujet + verbe → « did the firm release ». (A) ordre normal, interdit ici. (B) inversion sans auxiliaire, incorrecte. (D) l'auxiliaire est mal placé.",
  }),
  p5("p5-ch8", "champion", "logistique", "Economic ou economical ?", {
    prompt:
      "Switching to LED lighting is a highly ------- way to reduce the factory's energy bills.",
    choices: ["economy", "economic", "economically", "economical"],
    answer: 3,
    skill: "famille-de-mots",
    explanation:
      "« economical » = économique au sens « qui fait économiser de l'argent ». (B) « economic » = qui concerne l'économie (economic growth, economic policy) : c'est LE piège classique de cette famille. (A) « economy » est un nom. (C) « economically » est un adverbe, impossible devant le nom « way ».",
  }),
];

// ---------------------------------------------------------------------
// PART 6 — Text Completion
// ---------------------------------------------------------------------
const part6: Exercise[] = [
  {
    id: "p6-f1",
    part: 6,
    level: "foundation",
    theme: "service-client",
    title: "E-mail : confirmation de commande",
    documents: [
      {
        kind: "email",
        meta: [
          { label: "To", value: "Paul Andersen" },
          { label: "From", value: "Customer Service, Officeline Supplies" },
          { label: "Subject", value: "Your order #58213" },
        ],
        paragraphs: [
          "Dear Mr. Andersen,",
          "Thank you for your recent order. We are pleased to inform you that your items {{1}} by our warehouse team this morning. They should reach you within three business days.",
          "{{2}}, one item, the ergonomic keyboard (model K-200), is currently out of stock. We will send it separately as soon as it {{3}} available. {{4}}",
          "If you have any questions, please contact us at 555-0190.",
          "Sincerely,\nOfficeline Customer Service",
        ],
      },
    ],
    questions: [
      {
        id: "p6-f1-q1",
        choices: ["pack", "packed", "were packed", "are packing"],
        answer: 2,
        skill: "voix-passive",
        explanation:
          "Les articles ne s'emballent pas eux-mêmes : ils ONT ÉTÉ emballés « by our warehouse team » → passif. « this morning » (moment terminé) → prétérit passif : « were packed ». (B) « packed » à l'actif voudrait dire que les articles ont emballé quelque chose. (D) présent continu actif, même problème.",
      },
      {
        id: "p6-f1-q2",
        choices: ["Therefore", "However", "For example", "Similarly"],
        answer: 1,
        skill: "connecteurs",
        explanation:
          "Le paragraphe précédent annonce une bonne nouvelle (commande expédiée), celui-ci un problème (article en rupture) → opposition : « However ». (A) « Therefore » = conséquence. (C) « For example » = illustration. (D) « Similarly » = ressemblance.",
      },
      {
        id: "p6-f1-q3",
        choices: ["became", "will become", "becoming", "becomes"],
        answer: 3,
        skill: "temps-verbaux",
        explanation:
          "Après « as soon as », « when », « before », « after » (subordonnée de temps), on utilise le PRÉSENT pour parler du futur : « as soon as it becomes available ». (B) « will become » est LE piège : jamais de « will » après « as soon as ».",
      },
      {
        id: "p6-f1-q4",
        choices: [
          "You will not be charged for this item until it is shipped.",
          "Your order has been canceled at your request.",
          "Our warehouse is located in Denver.",
          "We hope you enjoyed your stay with us.",
        ],
        answer: 0,
        skill: "insertion-phrase",
        explanation:
          "La phrase doit prolonger l'idée du clavier envoyé plus tard : « vous ne serez pas débité avant l'expédition » est la suite logique. (B) contredit tout l'e-mail (la commande est en cours). (C) est hors sujet. (D) parle d'un séjour, pas d'une commande.",
      },
    ],
  },
  {
    id: "p6-c1",
    part: 6,
    level: "challenger",
    theme: "bureau",
    title: "Mémo : travaux au 4e étage",
    documents: [
      {
        kind: "memo",
        meta: [
          { label: "To", value: "All Staff" },
          { label: "From", value: "Facilities Management" },
          { label: "Date", value: "March 3" },
          { label: "Subject", value: "Renovation of the fourth floor" },
        ],
        paragraphs: [
          "Please be advised that renovation work on the fourth floor will begin on Monday, March 10. The project is expected to last approximately six weeks. During this period, employees who normally work on the fourth floor will be {{1}} relocated to the conference area on the second floor. {{2}}",
          "Every effort will be made to keep noise to a minimum during business hours. Most of the work involving heavy machinery will be carried out {{3}} 6:00 P.M. and 10:00 P.M.",
          "We appreciate your patience and {{4}} during this time. Questions may be directed to Facilities Manager Oliver Grant at extension 4412.",
        ],
      },
    ],
    questions: [
      {
        id: "p6-c1-q1",
        choices: ["temporary", "temporaries", "temporarily", "temporariness"],
        answer: 2,
        skill: "famille-de-mots",
        explanation:
          "Le blanc se trouve entre « will be » et le participe « relocated » : il modifie un verbe → adverbe « temporarily » (temporairement). (A) « temporary » est un adjectif : il qualifierait un nom (a temporary office).",
      },
      {
        id: "p6-c1-q2",
        choices: [
          "The renovation was completed ahead of schedule.",
          "The second floor will remain closed to all staff.",
          "Please submit your vacation requests by Friday.",
          "Our team will move all desks and computers there on Saturday, March 8.",
        ],
        answer: 3,
        skill: "insertion-phrase",
        explanation:
          "La phrase précédente annonce un déménagement temporaire au 2e étage ; « there » renvoie à ce lieu et le samedi 8 mars tombe juste avant le début des travaux (lundi 10). (A) contredit le futur (les travaux n'ont pas commencé). (B) contredit le déménagement au 2e étage. (C) est hors sujet.",
      },
      {
        id: "p6-c1-q3",
        choices: ["between", "among", "from", "within"],
        answer: 0,
        skill: "prepositions",
        explanation:
          "« between X and Y » pour un intervalle entre deux bornes : « between 6:00 P.M. and 10:00 P.M. ». (C) « from » s'emploie avec « to » (from 6 to 10), jamais avec « and ». (B) « among » = parmi (plus de deux éléments). (D) « within » = dans un délai de.",
      },
      {
        id: "p6-c1-q4",
        choices: ["cooperate", "cooperation", "cooperative", "cooperatively"],
        answer: 1,
        skill: "famille-de-mots",
        explanation:
          "Structure parallèle : « your patience and your ------- » → deux NOMS reliés par « and ». « cooperation » est le nom. (A) verbe, (C) adjectif, (D) adverbe.",
      },
    ],
  },
  {
    id: "p6-c2",
    part: 6,
    level: "challenger",
    theme: "service-client",
    title: "Lettre : réponse à une réclamation",
    documents: [
      {
        kind: "letter",
        meta: [
          { label: "To", value: "Ms. Jane Whitfield" },
          { label: "From", value: "Martin Delgado, Guest Relations Manager, Harbor Point Hotel" },
          { label: "Date", value: "July 18" },
        ],
        paragraphs: [
          "Dear Ms. Whitfield,",
          "Thank you for {{1}} us about the problem during your recent stay at the Harbor Point Hotel. We were sorry to learn that the air-conditioning in your room was not working properly. {{2}}",
          "As a gesture of goodwill, we have refunded the cost of one night to your credit card. The refund should appear on your statement {{3}} five to seven business days.",
          "We hope you will give us another opportunity to welcome you. Please use the code HPH-25 when booking your next stay to receive a 15 percent discount, {{4}} until December 31.",
          "Sincerely,\nMartin Delgado",
        ],
      },
    ],
    questions: [
      {
        id: "p6-c2-q1",
        choices: ["contact", "contacted", "contacting", "to contact"],
        answer: 2,
        skill: "famille-de-mots",
        explanation:
          "Après une préposition (« for »), le verbe prend la forme en -ING : « Thank you for contacting us ». (D) « to contact » est impossible après une préposition. (A) et (B) ne peuvent pas suivre « for ».",
      },
      {
        id: "p6-c2-q2",
        choices: [
          "We are pleased that you enjoyed the swimming pool.",
          "Our maintenance team has since replaced the unit in that room.",
          "Unfortunately, we are fully booked next month.",
          "The hotel first opened in 1998.",
        ],
        answer: 1,
        skill: "insertion-phrase",
        explanation:
          "Après la description du problème (climatisation en panne), la suite logique est la solution apportée : l'unité a été remplacée. « the unit » reprend « the air-conditioning ». (A) ton incohérent avec une réclamation. (C) décourage la cliente alors que la lettre l'invite à revenir. (D) hors sujet.",
      },
      {
        id: "p6-c2-q3",
        choices: ["during", "since", "within", "among"],
        answer: 2,
        skill: "prepositions",
        explanation:
          "« within five to seven business days » = dans un délai de 5 à 7 jours ouvrés. (A) « during » s'emploie avec une période nommée (during the week), pas avec un délai. (B) « since » = depuis. (D) « among » = parmi.",
      },
      {
        id: "p6-c2-q4",
        choices: ["valid", "validity", "validate", "validation"],
        answer: 0,
        skill: "famille-de-mots",
        explanation:
          "« a 15 percent discount, valid until December 31 » = une réduction, valable jusqu'au 31 décembre. C'est une relative réduite (« which is valid ») : il faut un ADJECTIF. (B) et (D) sont des noms, (C) un verbe.",
      },
    ],
  },
  {
    id: "p6-ch1",
    part: 6,
    level: "champion",
    theme: "finance",
    title: "Communiqué : une acquisition",
    documents: [
      {
        kind: "press-release",
        heading: "Calder Biotech Announces Acquisition of Novum Labs",
        paragraphs: [
          "BOSTON (May 14) — Calder Biotech announced today that it has reached an agreement to acquire Novum Labs, a developer of diagnostic software, for $240 million. The deal, which is still {{1}} to regulatory approval, is expected to close in the third quarter.",
          "Novum's platform, which analyzes medical images using machine learning, {{2}} by more than 300 hospitals across North America. Calder plans to integrate the technology into its existing line of laboratory equipment.",
          "{{3}} Novum's two founders will also remain with the company to lead a newly created digital health division. \"Joining Calder gives us the resources to grow far beyond what we could have achieved {{4}},\" said Novum co-founder Dr. Amara Osei.",
        ],
      },
    ],
    questions: [
      {
        id: "p6-ch1-q1",
        choices: ["subjective", "subject", "subjected", "subjecting"],
        answer: 1,
        skill: "vocabulaire",
        explanation:
          "Expression figée : « (be) subject to approval » = sous réserve d'approbation. Très fréquente dans les contrats et communiqués. (C) « subjected to » signifie « soumis à (une épreuve) » : subjected to criticism. (A) « subjective » = subjectif.",
      },
      {
        id: "p6-ch1-q2",
        choices: ["uses", "has used", "is used", "using"],
        answer: 2,
        skill: "voix-passive",
        explanation:
          "Le sujet est « Novum's platform » (la relative entre virgules est une incise) et l'agent est introduit par « by more than 300 hospitals » → PASSIF : « is used ». (A) et (B) sont actifs : la plateforme n'utilise pas les hôpitaux. (D) n'est pas conjugué.",
      },
      {
        id: "p6-ch1-q3",
        choices: [
          "Calder's stock price has fallen for five consecutive years.",
          "As part of the agreement, Calder will retain all 85 of Novum's employees.",
          "The acquisition was rejected by regulators last week.",
          "Medical imaging is a relatively new field of research.",
        ],
        answer: 1,
        skill: "insertion-phrase",
        explanation:
          "La phrase suivante dit « Novum's two founders will ALSO remain » : « also » suppose qu'on vient de parler d'autres personnes qui restent → les 85 salariés conservés. (C) contredit « still subject to regulatory approval ». (A) et (D) ne préparent pas « also ».",
      },
      {
        id: "p6-ch1-q4",
        choices: ["independent", "independence", "independently", "depend"],
        answer: 2,
        skill: "famille-de-mots",
        explanation:
          "« what we could have achieved -------- » : le mot décrit la manière d'accomplir → adverbe « independently » (seuls, de façon indépendante). (A) adjectif sans nom à qualifier. (B) nom : impossible, car « what » est déjà le complément de « achieved ». (D) verbe.",
      },
    ],
  },
];

// ---------------------------------------------------------------------
// PART 7 — Reading Comprehension (simple, double, triple passages)
// ---------------------------------------------------------------------
const part7: Exercise[] = [
  {
    id: "p7-f1",
    part: 7,
    level: "foundation",
    theme: "annonces",
    title: "Avis : fermeture du parking",
    documents: [
      {
        kind: "notice",
        heading: "NOTICE TO ALL TENANTS — Westgate Business Center",
        paragraphs: [
          "The underground parking garage will be closed on Saturday, June 7, from 7:00 A.M. to 5:00 P.M. so that the floor can be resurfaced.",
          "During this time, tenants and visitors may park free of charge at the Elm Street Public Lot, located two blocks east of the building. Please show your Westgate access card to the attendant.",
          "Vehicles remaining in the garage after 7:00 A.M. on June 7 will be moved at the owner's expense. We apologize for any inconvenience.",
        ],
      },
    ],
    questions: [
      {
        id: "p7-f1-q1",
        prompt: "Why will the parking garage be closed?",
        choices: [
          "A private event will take place there.",
          "Security cameras will be installed.",
          "Its floor will be repaired.",
          "The building is being sold.",
        ],
        answer: 2,
        skill: "comprehension-detail",
        explanation:
          "« so that the floor can be resurfaced » = pour refaire le revêtement du sol → « Its floor will be repaired ». La réponse reformule toujours le texte : ne cherche pas le mot exact, cherche le même SENS.",
      },
      {
        id: "p7-f1-q2",
        prompt: "What are tenants asked to do at the Elm Street lot?",
        choices: [
          "Pay a daily fee",
          "Register their car online",
          "Arrive before 7:00 A.M.",
          "Show an access card",
        ],
        answer: 3,
        skill: "comprehension-detail",
        explanation:
          "« Please show your Westgate access card to the attendant. » (A) Faux : le parking est « free of charge » (gratuit). (C) 7:00 A.M. est l'heure de fermeture du garage, pas une consigne pour Elm Street.",
      },
      {
        id: "p7-f1-q3",
        prompt: "What will happen to vehicles left in the garage after 7:00 A.M.?",
        choices: [
          "They will be moved.",
          "Their owners will receive a $50 fine.",
          "They will be cleaned.",
          "They will be locked inside until 5:00 P.M.",
        ],
        answer: 0,
        skill: "comprehension-detail",
        explanation:
          "« will be moved at the owner's expense » = déplacés aux frais du propriétaire. (B) Aucun montant d'amende n'est mentionné : au TOEIC, une réponse avec un chiffre absent du texte est fausse.",
      },
    ],
  },
  {
    id: "p7-f2",
    part: 7,
    level: "foundation",
    theme: "marketing",
    title: "Messagerie : avant le salon",
    documents: [
      {
        kind: "chat",
        heading: "Text-message chain",
        chat: [
          { author: "Nadia Rossi", time: "9:12 A.M.", text: "Hi Ben, are you still at the print shop?" },
          { author: "Ben Carter", time: "9:14 A.M.", text: "Yes, I just picked up the brochures for the trade show." },
          {
            author: "Nadia Rossi",
            time: "9:15 A.M.",
            text: "Great. Could you also get 200 business cards for Mr. Haddad? He forgot his.",
          },
          { author: "Ben Carter", time: "9:17 A.M.", text: "Sure. Same design as last time?" },
          {
            author: "Nadia Rossi",
            time: "9:18 A.M.",
            text: "Yes, but his title has changed. He's now Regional Sales Director.",
          },
          { author: "Ben Carter", time: "9:19 A.M.", text: "Got it. They say it'll take about an hour." },
          { author: "Nadia Rossi", time: "9:20 A.M.", text: "No problem. Our booth opens at 11." },
        ],
      },
    ],
    questions: [
      {
        id: "p7-f2-q1",
        prompt: "Where most likely is Mr. Carter?",
        choices: [
          "At a trade show booth",
          "At a print shop",
          "In Mr. Haddad's office",
          "At an airport",
        ],
        answer: 1,
        skill: "inference",
        explanation:
          "Nadia : « are you still at the print shop? » — Ben : « Yes ». (A) Le stand est mentionné, mais il n'ouvre qu'à 11 h et Ben n'y est pas encore.",
      },
      {
        id: "p7-f2-q2",
        prompt: "What is mentioned about Mr. Haddad?",
        choices: [
          "He will arrive late.",
          "He designed the brochures.",
          "He has a new job title.",
          "He works at the print shop.",
        ],
        answer: 2,
        skill: "comprehension-detail",
        explanation:
          "« his title has changed. He's now Regional Sales Director » → nouveau poste (job title). Il a oublié ses cartes de visite, mais rien n'indique qu'il soit en retard (A).",
      },
      {
        id: "p7-f2-q3",
        prompt: "At 9:20 A.M., what does Ms. Rossi most likely mean when she writes, \"No problem\"?",
        choices: [
          "She will pick up the cards herself.",
          "There is enough time to wait for the cards.",
          "The brochures are no longer needed.",
          "She has already contacted Mr. Haddad.",
        ],
        answer: 1,
        skill: "intention-locuteur",
        explanation:
          "Ben annonce environ une heure d'attente (prêt vers 10 h 20) ; le stand ouvre à 11 h → « No problem » = on a le temps d'attendre. Pour ces questions, relis le message juste AVANT et APRÈS la citation.",
      },
    ],
  },
  {
    id: "p7-c1",
    part: 7,
    level: "challenger",
    theme: "finance",
    title: "Facture d'un traiteur",
    documents: [
      {
        kind: "invoice",
        heading: "NORTHBRIDGE CATERING — Invoice #NC-3381",
        meta: [
          { label: "Bill to", value: "Altura Consulting, 45 Harbor Road, Suite 300" },
          { label: "Event", value: "Quarterly client seminar" },
          { label: "Event date", value: "April 22" },
          { label: "Invoice date", value: "April 23" },
        ],
        table: {
          headers: ["Item", "Qty", "Unit price", "Amount"],
          rows: [
            ["Buffet lunch (standard menu)", "60", "$18.00", "$1,080.00"],
            ["Vegetarian lunch", "15", "$18.00", "$270.00"],
            ["Coffee and tea service (half day)", "75", "$4.50", "$337.50"],
            ["Delivery and setup", "1", "$120.00", "$120.00"],
            ["Subtotal", "", "", "$1,807.50"],
            ["Returning-client discount (10% on food and beverages)", "", "", "−$168.75"],
            ["TOTAL DUE", "", "", "$1,638.75"],
          ],
        },
        footer:
          "Payment is due within 30 days of the event date. A late fee of 2% per month applies to overdue balances. Please note that delivery and setup fees are not eligible for discounts.",
      },
    ],
    questions: [
      {
        id: "p7-c1-q1",
        prompt: "What type of event was the catering for?",
        choices: ["A client seminar", "A product launch", "A staff party", "A job fair"],
        answer: 0,
        skill: "comprehension-detail",
        explanation: "La ligne « Event » indique « Quarterly client seminar ». Information factuelle : repère-la vite dans l'en-tête du document.",
      },
      {
        id: "p7-c1-q2",
        prompt: "How many people most likely attended the event?",
        choices: ["15", "60", "75", "120"],
        answer: 2,
        skill: "inference",
        explanation:
          "Inférence : 60 repas standards + 15 végétariens = 75 repas, et le service café/thé est compté pour 75 personnes. (A) et (B) ne comptent qu'un type de repas. (D) 120 est un prix (120 $), pas un nombre de personnes : piège du chiffre présent dans le document.",
      },
      {
        id: "p7-c1-q3",
        prompt: "Why did Altura Consulting receive a discount?",
        choices: [
          "It ordered more than 50 meals.",
          "It paid in advance.",
          "The delivery was late.",
          "It has used Northbridge Catering before.",
        ],
        answer: 3,
        skill: "inference",
        explanation:
          "« Returning-client discount » = remise client fidèle → l'entreprise a déjà fait appel à ce traiteur. (A) plausible, mais aucune remise liée à la quantité n'est mentionnée. (B) Le paiement est dû sous 30 jours : il n'a donc pas été fait à l'avance.",
      },
      {
        id: "p7-c1-q4",
        prompt: "What is indicated about the delivery and setup fee?",
        choices: [
          "It is charged per guest.",
          "It was not discounted.",
          "It was waived.",
          "It includes a late fee.",
        ],
        answer: 1,
        skill: "comprehension-detail",
        explanation:
          "Note en bas de facture : « delivery and setup fees are not eligible for discounts », et la remise ne porte que sur « food and beverages ». (A) La quantité est de 1 (forfait). (C) « waived » = annulé / offert : faux, 120 $ sont facturés.",
      },
    ],
  },
  {
    id: "p7-c2",
    part: 7,
    level: "challenger",
    theme: "rh",
    title: "E-mail : offre d'emploi",
    documents: [
      {
        kind: "email",
        meta: [
          { label: "To", value: "Clara Mendes" },
          { label: "From", value: "Hiroshi Tanabe, HR Director, Vantage Logistics" },
          { label: "Date", value: "September 2" },
          { label: "Subject", value: "Offer of employment" },
        ],
        paragraphs: [
          "Dear Ms. Mendes,",
          "On behalf of Vantage Logistics, I am delighted to offer you the position of Supply Chain Analyst at our Rotterdam office. [[1]] As discussed during your final interview, your starting annual salary will be €52,000, and you will be eligible for a performance bonus after your first six months.",
          "Your first day would be Monday, October 6. [[2]] During your first week, you will take part in our orientation program, which includes training on our inventory management system.",
          "Please confirm your acceptance by signing the attached contract and returning it to me by September 12. [[3]] Should you have any questions about the benefits package, feel free to contact my assistant, Lotte Visser, at extension 215. [[4]]",
          "We look forward to welcoming you to the team.",
          "Best regards,\nHiroshi Tanabe",
        ],
      },
    ],
    questions: [
      {
        id: "p7-c2-q1",
        prompt: "What is the purpose of the e-mail?",
        choices: [
          "To schedule an interview",
          "To request a reference",
          "To offer a job",
          "To announce a promotion",
        ],
        answer: 2,
        skill: "comprehension-globale",
        explanation:
          "« I am delighted to offer you the position of Supply Chain Analyst » → proposition d'embauche. (A) L'entretien a déjà eu lieu (« your final interview »). (D) Une promotion concernerait un salarié existant.",
      },
      {
        id: "p7-c2-q2",
        prompt: "What is Ms. Mendes asked to do by September 12?",
        choices: [
          "Return a signed document",
          "Complete a training course",
          "Call Ms. Visser",
          "Visit the Rotterdam office",
        ],
        answer: 0,
        skill: "comprehension-detail",
        explanation:
          "« signing the attached contract and returning it to me by September 12 » → renvoyer un document signé. (C) Contacter Ms. Visser est facultatif (« feel free to »), et sans date limite.",
      },
      {
        id: "p7-c2-q3",
        prompt: "What is indicated about the orientation program?",
        choices: [
          "It lasts six months.",
          "It is optional.",
          "It takes place in September.",
          "It includes software training.",
        ],
        answer: 3,
        skill: "comprehension-detail",
        explanation:
          "« training on our inventory management system » = formation sur un logiciel de gestion des stocks. (A) « six months » concerne le bonus. (C) Le programme a lieu pendant la première semaine, donc en octobre.",
      },
      {
        id: "p7-c2-q4",
        prompt:
          "In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong?\n\"Please report to the reception desk on the ground floor at 8:30 A.M.\"",
        choices: ["[1]", "[2]", "[3]", "[4]"],
        answer: 1,
        skill: "insertion-phrase",
        explanation:
          "La phrase donne une consigne pour le premier jour : elle suit logiquement « Your first day would be Monday, October 6 » → position [2]. Aux autres positions, on parle du salaire [1], du contrat [3] ou des avantages [4] : la phrase n'aurait aucun lien.",
      },
    ],
  },
  {
    id: "p7-ch1",
    part: 7,
    level: "champion",
    theme: "logistique",
    title: "Article : les entrepôts partagés",
    documents: [
      {
        kind: "article",
        heading: "Small Carriers Turn to Shared Warehousing",
        meta: [{ label: "By", value: "Dana Whitlock" }],
        paragraphs: [
          "Rising rents for industrial space have pushed many small freight companies to rethink how they store goods. Instead of signing long-term leases on their own warehouses, a growing number are joining shared facilities, where several businesses rent space on a monthly basis and split the cost of equipment and staff.",
          "\"Five years ago, nobody in our network would have considered it,\" says Marcus Bell, operations director at Tri-County Freight, which moved its inventory to a shared site in Fairview last year. \"Now it's simply a matter of survival.\" Bell estimates that the move has cut his company's storage costs by nearly 35 percent.",
          "The model is not without drawbacks. Because space is allocated on a first-come, first-served basis, tenants can struggle to secure extra room during peak seasons such as the holiday period. Some operators also worry about the confidentiality of their client lists when sharing loading docks with competitors.",
          "Nevertheless, analysts expect the trend to continue. According to a recent report by the Midland Logistics Council, the number of shared warehouses in the region has tripled since 2021, and demand currently outstrips supply.",
        ],
      },
    ],
    questions: [
      {
        id: "p7-ch1-q1",
        prompt: "What is the article mainly about?",
        choices: [
          "A new type of delivery vehicle",
          "Government regulations on warehouses",
          "A change in how some companies store goods",
          "The merger of two freight companies",
        ],
        answer: 2,
        skill: "comprehension-globale",
        explanation:
          "Le sujet est posé dès la 1re phrase : les petites entreprises de fret « rethink how they store goods » et passent aux entrepôts partagés. Les autres options ne sont jamais évoquées.",
      },
      {
        id: "p7-ch1-q2",
        prompt: "What does Mr. Bell suggest about shared warehouses?",
        choices: [
          "They were not seen as an option in the past.",
          "They are safer than private warehouses.",
          "They are mainly used during the holidays.",
          "They cost more than he expected.",
        ],
        answer: 0,
        skill: "inference",
        explanation:
          "« Five years ago, nobody in our network would have considered it » → autrefois, personne n'envisageait cette solution. (B) L'article évoque au contraire des inquiétudes de confidentialité. (D) Contredit la baisse de 35 % des coûts.",
      },
      {
        id: "p7-ch1-q3",
        prompt: "What is indicated about Tri-County Freight?",
        choices: [
          "It owns several warehouses in Fairview.",
          "It has reduced its storage costs.",
          "It moved to a shared site five years ago.",
          "It belongs to the Midland Logistics Council.",
        ],
        answer: 1,
        skill: "comprehension-detail",
        explanation:
          "« the move has cut his company's storage costs by nearly 35 percent ». (C) Piège temporel : le déménagement a eu lieu « last year » ; « five years ago » renvoie à une autre idée. (D) Le Council a publié un rapport, rien n'indique que l'entreprise en soit membre.",
      },
      {
        id: "p7-ch1-q4",
        prompt: "What is mentioned as a disadvantage of shared facilities?",
        choices: [
          "Higher equipment costs",
          "Long-term lease requirements",
          "Limited space during busy periods",
          "Poor access to highways",
        ],
        answer: 2,
        skill: "comprehension-detail",
        explanation:
          "« tenants can struggle to secure extra room during peak seasons » → manque de place en haute saison. (A) Les coûts d'équipement sont PARTAGÉS, donc réduits. (B) C'est justement ce que ces entreprises évitent (« Instead of signing long-term leases »).",
      },
      {
        id: "p7-ch1-q5",
        prompt: "In paragraph 4, the word \"outstrips\" is closest in meaning to",
        choices: ["follows", "matches", "reduces", "exceeds"],
        answer: 3,
        skill: "vocabulaire",
        explanation:
          "« demand outstrips supply » = la demande DÉPASSE l'offre → « exceeds ». Le contexte aide : le nombre d'entrepôts a triplé et pourtant cela ne suffit pas. (B) « matches » dirait que l'offre et la demande sont égales.",
      },
    ],
  },
  {
    id: "p7-ch2",
    part: 7,
    level: "champion",
    theme: "contrats",
    title: "Double passage : espace de coworking",
    documents: [
      {
        kind: "webpage",
        heading: "Meridian Coworking — Membership Plans",
        table: {
          headers: ["Plan", "Access", "Meeting room", "Price / month"],
          rows: [
            ["Flex", "10 days per month, 8 A.M.–8 P.M.", "2 hours", "$150"],
            ["Resident", "Unlimited days, 8 A.M.–8 P.M.", "5 hours", "$290"],
            ["Dedicated Desk", "24/7, your own desk in the open space", "10 hours", "$420"],
            ["Private Office (up to 4 people)", "24/7, lockable private room", "20 hours", "$1,350"],
          ],
        },
        paragraphs: [
          "All plans include high-speed Wi-Fi, black-and-white printing (up to 100 pages per month), and complimentary coffee and tea. Members who commit to six months or more receive a 10% discount. Extra meeting room time is billed at $25 per hour.",
        ],
      },
      {
        kind: "email",
        meta: [
          { label: "To", value: "membership@meridiancowork.com" },
          { label: "From", value: "Sofia Lindqvist" },
          { label: "Date", value: "February 3" },
          { label: "Subject", value: "Membership inquiry" },
        ],
        paragraphs: [
          "Hello,",
          "I run a small translation agency, and my two colleagues and I currently work from home. We are looking for a space where the three of us can work together every day. Since we handle confidential legal documents, we need a room that can be locked, and we often stay late into the evening to meet deadlines for clients in Asia.",
          "We would also need a meeting room about three or four times a month, for roughly two hours each time. I would like to sign up for a full year if possible.",
          "Finally, could you tell me whether your printers can handle color documents? We sometimes print brochures for our clients.",
          "Best regards,\nSofia Lindqvist",
        ],
      },
    ],
    questions: [
      {
        id: "p7-ch2-q1",
        prompt: "What is indicated about all Meridian membership plans?",
        choices: [
          "They offer 24-hour access.",
          "They include a personal desk.",
          "They include free hot drinks.",
          "They require a one-year commitment.",
        ],
        answer: 2,
        skill: "comprehension-detail",
        explanation:
          "« All plans include… complimentary coffee and tea » → boissons chaudes offertes (complimentary = gratuit). (A) Seules 2 formules sur 4 sont ouvertes 24 h/24. (D) Six mois donnent droit à une remise, mais ce n'est pas obligatoire.",
      },
      {
        id: "p7-ch2-q2",
        prompt: "Why is Ms. Lindqvist looking for a coworking space?",
        choices: [
          "Her office is being renovated.",
          "She wants to work alongside her colleagues.",
          "She is opening a branch in Asia.",
          "Her clients asked her to move.",
        ],
        answer: 1,
        skill: "comprehension-detail",
        explanation:
          "« my two colleagues and I currently work from home. We are looking for a space where the three of us can work together » → travailler ensemble. (A) Ils n'ont pas de bureau. (C) L'Asie concerne leurs clients, pas une nouvelle agence.",
      },
      {
        id: "p7-ch2-q3",
        prompt: "Which plan will Ms. Lindqvist most likely choose?",
        choices: ["Flex", "Resident", "Dedicated Desk", "Private Office"],
        answer: 3,
        skill: "inference",
        explanation:
          "Croise les deux documents : 3 personnes + une pièce qui ferme à clé (documents confidentiels) + travail tard le soir → seule la formule « Private Office (up to 4 people) — 24/7, lockable private room » convient. (B) ferme à 20 h. (C) est un bureau en open space, sans pièce fermée.",
      },
      {
        id: "p7-ch2-q4",
        prompt: "What will Ms. Lindqvist most likely receive if she signs up for a year?",
        choices: [
          "Free color printing",
          "A 10 percent discount",
          "Extra meeting room hours",
          "One month of free access",
        ],
        answer: 1,
        skill: "inference",
        explanation:
          "Elle veut s'engager « for a full year » ; or le site indique : « Members who commit to six months or more receive a 10% discount ». (A) L'impression incluse est en noir et blanc ; c'est justement sa question sur la couleur.",
      },
      {
        id: "p7-ch2-q5",
        prompt:
          "How many extra meeting room hours will Ms. Lindqvist probably have to pay for each month?",
        choices: ["None", "2", "6", "8"],
        answer: 0,
        skill: "inference",
        explanation:
          "Besoin : 3 à 4 réunions × 2 h = 6 à 8 h par mois. La formule « Private Office » inclut 20 h → aucune heure supplémentaire à payer. (C) et (D) correspondent à son besoin total, pas aux heures EN PLUS du forfait : piège typique des doubles passages.",
      },
    ],
  },
  {
    id: "p7-ch3",
    part: 7,
    level: "champion",
    theme: "rh",
    title: "Triple passage : ateliers de la bibliothèque",
    documents: [
      {
        kind: "notice",
        heading: "Harlow City Library — Spring Business Skills Workshops",
        table: {
          headers: ["Workshop", "Date", "Instructor", "Fee"],
          rows: [
            ["Writing Effective Business E-mails", "March 4", "Grace Holloway", "Free"],
            ["Introduction to Financial Statements", "March 11", "Victor Amari", "$30"],
            ["Negotiation Basics", "March 18", "Grace Holloway", "$30"],
            ["Presenting with Confidence", "March 25", "Lena Fischer", "$45"],
          ],
        },
        paragraphs: [
          "All workshops run from 6:00 to 8:00 P.M. in the Lakeview Room. Library cardholders receive a 50% discount on paid workshops. Registration closes three days before each session.",
        ],
      },
      {
        kind: "email",
        meta: [
          { label: "To", value: "events@harlowlibrary.org" },
          { label: "From", value: "Tomás Herrera" },
          { label: "Date", value: "March 12" },
          { label: "Subject", value: "Workshop registration" },
        ],
        paragraphs: [
          "Hello,",
          "I attended Ms. Holloway's session earlier this month and found it extremely practical. I would like to sign up for her next workshop as well.",
          "I am also interested in the session on financial statements, but I see that it has already taken place. Will it be offered again?",
          "Finally, I recently got a library card, so I assume the discount applies to me.",
          "Thank you,\nTomás Herrera",
        ],
      },
      {
        kind: "email",
        meta: [
          { label: "To", value: "Tomás Herrera" },
          { label: "From", value: "Abby Chen, Events Coordinator" },
          { label: "Date", value: "March 13" },
          { label: "Subject", value: "RE: Workshop registration" },
        ],
        paragraphs: [
          "Dear Mr. Herrera,",
          "Thank you for your kind words about Ms. Holloway's workshop. I will be sure to pass them along to her. You are now registered for her next session, and the cardholder discount has been applied to your registration.",
          "Regarding your other question, Mr. Amari will repeat his workshop in May. I have added your name to our notification list.",
          "Please also note that, due to a scheduling conflict, all workshops taking place after March 20 will be held in the Garden Room on the second floor instead of the Lakeview Room.",
          "Best regards,\nAbby Chen",
        ],
      },
    ],
    questions: [
      {
        id: "p7-ch3-q1",
        prompt: "What is suggested about Mr. Herrera?",
        choices: [
          "He works at Harlow City Library.",
          "He has attended a free workshop.",
          "He teaches finance courses.",
          "He missed Ms. Holloway's workshop.",
        ],
        answer: 1,
        skill: "inference",
        explanation:
          "Croisement doc 2 + doc 1 : il a assisté à la séance de Ms. Holloway « earlier this month » (donc le 4 mars, « Writing Effective Business E-mails »), et ce premier atelier est « Free ». (D) est le contraire de ce qu'il écrit.",
      },
      {
        id: "p7-ch3-q2",
        prompt: "Which workshop has Mr. Herrera registered for?",
        choices: [
          "Writing Effective Business E-mails",
          "Introduction to Financial Statements",
          "Negotiation Basics",
          "Presenting with Confidence",
        ],
        answer: 2,
        skill: "inference",
        explanation:
          "Il veut « her next workshop » (celui de Ms. Holloway) → le prochain atelier de Grace Holloway est « Negotiation Basics » le 18 mars. Il s'inscrit le 12-13 mars, avant la clôture (3 jours avant) : l'inscription est valide.",
      },
      {
        id: "p7-ch3-q3",
        prompt: "How much will Mr. Herrera most likely pay for his workshop?",
        choices: ["Nothing", "$15", "$30", "$45"],
        answer: 1,
        skill: "inference",
        explanation:
          "Triple croisement : Negotiation Basics coûte 30 $ (doc 1) ; il a une carte de bibliothèque (doc 2) ; la remise de 50 % a été appliquée (doc 3) → 15 $. (C) 30 $ est le prix SANS remise : le piège le plus fréquent.",
      },
      {
        id: "p7-ch3-q4",
        prompt: "What does Ms. Chen say about Mr. Amari?",
        choices: [
          "He will teach his workshop again.",
          "He has canceled his workshop.",
          "He will replace Ms. Holloway.",
          "He recommended Mr. Herrera.",
        ],
        answer: 0,
        skill: "comprehension-detail",
        explanation: "« Mr. Amari will repeat his workshop in May » → il donnera à nouveau son atelier. « repeat » est reformulé en « teach… again ».",
      },
      {
        id: "p7-ch3-q5",
        prompt: "Where will the \"Presenting with Confidence\" workshop most likely take place?",
        choices: [
          "In the Lakeview Room",
          "Online",
          "In the Garden Room",
          "In Ms. Fischer's office",
        ],
        answer: 2,
        skill: "inference",
        explanation:
          "Doc 1 : l'atelier a lieu le 25 mars, normalement en Lakeview Room. Doc 3 : tous les ateliers APRÈS le 20 mars passent en Garden Room → Garden Room. (A) est l'information d'origine, devenue fausse : piège classique des triples passages.",
      },
    ],
  },
];

export const readingExercises: Exercise[] = [...part5, ...part6, ...part7];
