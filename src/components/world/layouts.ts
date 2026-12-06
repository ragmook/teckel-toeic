import type { Box } from "./Hotspot";

export interface Zone {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export type ObjId =
  | "window"
  | "frame"
  | "desk"
  | "wardrobe"
  | "plant"
  | "kennel"
  | "bowl"
  | "basket"
  | "ball"
  | "brush"
  | "mound"
  | "gate"
  | "tree"
  | "flowers";

export interface SceneLayout {
  /** Limite mur / sol (en % de la hauteur). */
  wallBottom: number;
  /** Paysage : le jardin occupe la droite à partir de gardenX (% largeur). */
  gardenX: number | null;
  /** Portrait : le jardin occupe le bas à partir de gardenY (% hauteur). */
  gardenY: number | null;
  rug: Box;
  objects: Record<ObjId, Box>;
  floor: Zone;
  garden: Zone;
  /** Largeur du teckel (% de la largeur de la scène) au premier plan. */
  dogW: number;
  home: { x: number; y: number };
  bed: { x: number; y: number };
}

export const LANDSCAPE: SceneLayout = {
  wallBottom: 60,
  gardenX: 72,
  gardenY: null,
  rug: { x: 14, y: 70, w: 50, h: 24 },
  objects: {
    window: { x: 19, y: 7, w: 17, h: 36 },
    frame: { x: 38, y: 12, w: 6, h: 11 },
    desk: { x: 1, y: 35, w: 19, h: 32 },
    wardrobe: { x: 45, y: 12, w: 13, h: 53 },
    plant: { x: 38.5, y: 43, w: 5, h: 21 },
    kennel: { x: 59, y: 51, w: 11, h: 19 },
    bowl: { x: 23, y: 70, w: 7, h: 7 },
    basket: { x: 33, y: 79, w: 8, h: 7 },
    ball: { x: 41.6, y: 82.5, w: 2.4, h: 4 },
    brush: { x: 27.5, y: 84, w: 5, h: 3.2 },
    mound: { x: 75, y: 73, w: 14, h: 11 },
    gate: { x: 84, y: 36, w: 14.5, h: 29 },
    tree: { x: 72.5, y: 20, w: 9, h: 42 },
    flowers: { x: 89, y: 70, w: 9, h: 7 },
  },
  floor: { x0: 9, x1: 67, y0: 70, y1: 95 },
  garden: { x0: 77, x1: 94, y0: 72, y1: 95 },
  dogW: 20,
  home: { x: 48, y: 86 },
  bed: { x: 46, y: 83 },
};

export const PORTRAIT: SceneLayout = {
  wallBottom: 45,
  gardenX: null,
  gardenY: 75,
  rug: { x: 10, y: 55, w: 80, h: 17 },
  objects: {
    window: { x: 30, y: 9, w: 40, h: 19 },
    frame: { x: 6, y: 11, w: 17, h: 9 },
    desk: { x: 1, y: 24, w: 40, h: 25 },
    wardrobe: { x: 68, y: 11, w: 30, h: 38 },
    plant: { x: 57, y: 33, w: 9, h: 13 },
    kennel: { x: 40, y: 36, w: 17, h: 12 },
    bowl: { x: 4, y: 57, w: 16, h: 6 },
    basket: { x: 74, y: 63, w: 20, h: 6 },
    ball: { x: 86, y: 58.5, w: 6, h: 3.6 },
    brush: { x: 60, y: 67, w: 12, h: 3.6 },
    mound: { x: 5, y: 83, w: 36, h: 11 },
    gate: { x: 58, y: 74, w: 38, h: 18 },
    tree: { x: 40, y: 73, w: 18, h: 13 },
    flowers: { x: 40, y: 92, w: 22, h: 5 },
  },
  floor: { x0: 16, x1: 84, y0: 57, y1: 72 },
  garden: { x0: 14, x1: 86, y0: 90, y1: 97 },
  dogW: 44,
  home: { x: 50, y: 68 },
  bed: { x: 50, y: 66 },
};

export const center = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h });
