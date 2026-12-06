"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import DogRig from "./dog/DogRig";
import type { DogEngineProps } from "./dog/types";

export type { AttackType, DogEngineProps, Expression, Pose } from "./dog/types";

/** Défini par next.config.ts : « 1 » si public/rive/teckel.riv existe au build. */
const HAS_RIVE = process.env.NEXT_PUBLIC_HAS_RIVE === "1";

const RiveDog = dynamic(() => import("./dog/RiveDog"), { ssr: false });

/**
 * Moteur du teckel : fichier Rive s'il est fourni, sinon le personnage
 * vectoriel articulé (physique de ressort Framer Motion).
 * Les accessoires et les robes sont dessinés par le rig vectoriel ;
 * un .riv doit les gérer lui-même (input coatIndex).
 */
export default function DachshundEngine(props: DogEngineProps) {
  const [riveFailed, setRiveFailed] = useState(false);
  if (HAS_RIVE && !riveFailed) return <RiveDog {...props} onError={() => setRiveFailed(true)} />;
  return <DogRig {...props} />;
}
