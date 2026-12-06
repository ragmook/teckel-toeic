# Teckel TOEIC 🐾

Révise le TOEIC avec ton teckel virtuel. Mélange de Nintendogs, Duolingo et duels entre amis, construit à partir de la banque de questions de [TOEIC Fighter](https://toeic-fighter.vercel.app).

## Fonctionnalités

- **Adoption** : inscription par e-mail et mot de passe, choix du nom et du pelage (noir et feu, chocolat, arlequin, poil long). Score TOEIC facultatif, sinon le niveau s'adapte tout seul.
- **La maison** : teckel animé en SVG. Il a faim (croquettes 🍪), aime les caresses (cœurs, yeux fermés) et rapporte la balle. Après 48 h sans révision, il fait la sieste sous sa couverture et se réveille à la première bonne réponse.
- **Le dressing** : bandana, collier, lunettes, béret, pull rayé et niche, achetés avec les croquettes gagnées en révisant.
- **Les balades** : Balade Express (10 questions qui mêlent nouveautés et os à ronger), entraînement ciblé par Part (1 à 7), chrono facultatif, audio US/UK et explications en français.
- **Os à ronger** : chaque erreur est enterrée au jardin et revient le lendemain. Après deux bonnes réponses d'affilée, l'os est croqué.
- **Grades** : Chiot Débutant → Teckel Explorateur → Saucisse Challenger (785+) → Teckel Élite (900+).
- **La meute** : amis par pseudo ou lien d'invitation, parc des teckels, « Wouf de rappel », objectif Duo hebdomadaire avec une écharpe à partager.
- **Duels** : duel asynchrone (les mêmes 10 questions, 24 h pour répondre) ou arène en direct via Supabase Realtime, avec Charge Saucisse, Aboiement Supersonique et Regard de Chien Battu.

## Stack

Next.js 16 (App Router), TypeScript, Tailwind CSS 4, framer-motion, lucide-react et Supabase (Auth, Postgres + RLS, Realtime).

## Lancer en local

```bash
cp .env.example .env.local   # renseigner l'URL et la clé publishable Supabase
npm install
npm run dev
```

La page `/dev` (uniquement en développement) sert de banc d'essai : teckels, pièce, quiz et test Realtime, sans écrire en base.

## Base de données

Les migrations sont dans `supabase/migrations/` :

- `0001_schema.sql` : tables, RLS, droits par colonne et publication Realtime ;
- `0002_functions.sql` : fonctions RPC (`SECURITY DEFINER`) pour toutes les écritures sensibles (récompenses, achats, duels, Duo).

Le client n'écrit jamais directement les croquettes, l'XP ou les scores : tout passe par ces fonctions.
