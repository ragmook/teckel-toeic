import type { Coat, FurLength, WearableId } from "@/lib/game";

/** Posture du corps. */
export type Pose =
  | "stand"
  | "walk"
  | "run"
  | "sit"
  | "sleep"
  | "eat"
  | "bark"
  | "petted"
  | "hop"
  | "dig"
  | "fight"
  | "attack"
  | "hurt";

/** Expression du visage, combinable avec la posture. */
export type Expression = "neutral" | "happy" | "sad" | "think" | "excited";

/** 1 = Charge Saucisse, 2 = Aboiement Supersonique, 3 = Regard de Chien Battu. */
export type AttackType = 0 | 1 | 2 | 3;

export interface DogEngineProps {
  coat: Coat;
  fur?: FurLength;
  accessories?: WearableId[];
  pose?: Pose;
  expression?: Expression;
  /** 0–100 : la queue bat d'autant plus vite. */
  happiness?: number;
  attackType?: AttackType;
  /** Les yeux suivent le curseur ou le doigt. */
  lookAtPointer?: boolean;
  flip?: boolean;
  className?: string;
  title?: string;
}
