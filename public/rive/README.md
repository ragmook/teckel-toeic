# Animation Rive du teckel (facultative)

Dépose ici `teckel.riv` pour remplacer le rig SVG par une animation Rive. Sa présence est détectée au build (`next.config.ts`), donc il faut relancer `npm run build` ou `npm run dev` après l'ajout. Si le fichier ne se charge pas, le rig SVG reprend automatiquement la main.

## State Machine attendue : `DachshundStateMachine`

| Input        | Type    | Valeurs                                                                 |
| ------------ | ------- | ----------------------------------------------------------------------- |
| `isWalking`  | booléen | marche                                                                  |
| `isRunning`  | booléen | course                                                                  |
| `isEating`   | trigger | mange à la gamelle                                                      |
| `isPetted`   | booléen | caresse ou brossage                                                     |
| `isSleeping` | booléen | sieste sous la couverture                                               |
| `isBarking`  | trigger | aboie                                                                   |
| `attackType` | nombre  | 0 aucune, 1 Charge Saucisse, 2 Aboiement Supersonique, 3 Regard de Chien Battu |
| `lookX`      | nombre  | 0 à 100, position horizontale du curseur autour du teckel               |
| `lookY`      | nombre  | 0 à 100, position verticale du curseur                                  |
| `coatIndex`  | nombre  | 0 Noir & Feu, 1 Chocolat & Feu, 2 Fauve, 3 Arlequin, 4 Crème doré, 5 Bringé |

Le plan de travail doit avoir un ratio d'environ 360 × 230, teckel aligné en bas. Les accessoires et la longueur du poil ne sont pas transmis à Rive : le fichier doit les gérer lui-même (le rig SVG, lui, les dessine tous).
