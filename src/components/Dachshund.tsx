"use client";

import DachshundEngine from "./DachshundEngine";
import type { AttackType, Expression, Pose } from "./dog/types";
import type { Coat, FurLength, WearableId } from "@/lib/game";

/** Humeurs « raccourcis » utilisées par les écrans (quiz, duels, récap…). */
export type DogMood =
  | "idle"
  | "happy"
  | "excited"
  | "petting"
  | "eating"
  | "thinking"
  | "sad_supportive"
  | "sleeping"
  | "fight"
  | "attack"
  | "hurt";

const MOOD: Record<DogMood, { pose: Pose; expression: Expression; happiness: number }> = {
  idle: { pose: "stand", expression: "neutral", happiness: 55 },
  happy: { pose: "stand", expression: "happy", happiness: 85 },
  excited: { pose: "hop", expression: "excited", happiness: 100 },
  petting: { pose: "petted", expression: "happy", happiness: 100 },
  eating: { pose: "eat", expression: "happy", happiness: 80 },
  thinking: { pose: "sit", expression: "think", happiness: 50 },
  sad_supportive: { pose: "sit", expression: "sad", happiness: 25 },
  sleeping: { pose: "sleep", expression: "neutral", happiness: 50 },
  fight: { pose: "fight", expression: "excited", happiness: 90 },
  attack: { pose: "attack", expression: "excited", happiness: 100 },
  hurt: { pose: "hurt", expression: "sad", happiness: 20 },
};

/** Teckel avec une humeur prédéfinie (raccourci vers le moteur). */
export default function Dachshund({
  coat,
  fur = "short",
  mood = "idle",
  accessories = [],
  className = "",
  flip = false,
  title,
  attackType = 1,
  lookAtPointer = false,
}: {
  coat: Coat;
  fur?: FurLength;
  mood?: DogMood;
  accessories?: WearableId[];
  className?: string;
  flip?: boolean;
  title?: string;
  attackType?: AttackType;
  lookAtPointer?: boolean;
}) {
  const m = MOOD[mood];
  return (
    <DachshundEngine
      coat={coat}
      fur={fur}
      accessories={accessories}
      pose={m.pose}
      expression={m.expression}
      happiness={m.happiness}
      attackType={mood === "attack" ? attackType : 0}
      lookAtPointer={lookAtPointer}
      flip={flip}
      className={className}
      title={title}
    />
  );
}
