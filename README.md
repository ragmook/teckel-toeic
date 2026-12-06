# Teckel TOEIC 🐾

Révise le TOEIC avec ton teckel virtuel. Mélange de Nintendogs, Duolingo et duels entre amis, construit à partir de la banque de questions de [TOEIC Fighter](https://toeic-fighter.vercel.app).

## Fonctionnalités

Pas de menu ni de barre latérale : toute la navigation passe par le décor.

- **La maison** (scène plein écran) : on clique sur les objets, avec un halo et une étiquette au survol.
  - **Gamelle** : tiroir à croquettes, le teckel court manger.
  - **Bureau d'étude** : entraînement TOEIC.
  - **Monticule** : os à ronger.
  - **Armoire** : personnalisation.
  - **Balle** : à lancer, il la rapporte.
  - **Brosse** : brossage avec des cœurs.
  - **Portail du jardin** : le parc.
  - Les répliques s'affichent dans une bulle de dialogue animée, avec de petits sons qu'on peut couper.
- **Moteur du teckel** (`<DachshundEngine />`) :
  - Il lit `public/rive/teckel.riv` s'il existe (State Machine `DachshundStateMachine`).
  - Sinon, il dessine un rig SVG articulé : regard qui suit le curseur, oreilles à ressort, pattes avec cycles de marche et de course, queue qui bat selon le bonheur, respiration, positions assise, sieste sous la couverture et combat.
- **Adoption** : 6 robes, poil ras ou long, caractère (Joueur, Gourmand, Intello, Bagarreur) qui change ses répliques. Le score TOEIC est facultatif (« Démarrer en mode adaptatif »).
- **L'armoire** :
  - Accessoires suspendus au portant, à essayer devant le miroir : hachimaki, lunettes rondes, béret, foulard, nœud papillon, pull marin, collier médaille, couronne.
  - Décors de la maison : Salon Cosy, Jardin Fleuri, Parc, Rives du Lac d'Annecy.
- **Le bureau d'étude** : Balade Express et Os à ronger sur post-it, classeur des Parts 1 à 7, carnet de bord (grade, niveau estimé, objectif) et réglages audio US/UK.
- **Os à ronger** : chaque erreur est enterrée au jardin et revient le lendemain. Après deux bonnes réponses d'affilée, l'os est croqué.
- **Grades** : Chiot Débutant → Teckel Explorateur → Saucisse Challenger (785+) → Teckel Élite (900+).
- **Le parc** :
  - Les teckels de la meute s'y promènent : clic pour un « Wouf de rappel » ou un défi.
  - La cabane mène aux amis, le panneau à la Promenade en duo, le ring aux duels.
- **Duels** :
  - Asynchrones : les mêmes 10 questions, 24 h pour répondre.
  - Arène en direct via Supabase Realtime : Charge Saucisse, Aboiement Supersonique et Regard de Chien Battu, chacun avec son animation.

## Stack

Next.js 16 (App Router), TypeScript, Tailwind CSS 4, framer-motion, lucide-react et Supabase (Auth, Postgres + RLS, Realtime).

## Lancer en local

```bash
cp .env.example .env.local   # renseigner l'URL et la clé publishable Supabase
npm install
npm run dev
```

La page `/dev` (uniquement en développement) sert de banc d'essai sans écrire en base : robes, poses et attaques du teckel, maison, bureau, armoire, quiz et test Realtime.

## Base de données

Les migrations sont dans `supabase/migrations/` :

- `0001_schema.sql` : tables, RLS, droits par colonne et publication Realtime ;
- `0002_functions.sql` : fonctions RPC (`SECURITY DEFINER`) pour toutes les écritures sensibles (récompenses, achats, duels, Duo) ;
- `0003_customization.sql` : robes, longueur du poil, caractère, décor de la maison et nouveau catalogue.

Le client n'écrit jamais directement les croquettes, l'XP ou les scores : tout passe par ces fonctions.
