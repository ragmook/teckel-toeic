"use client";

import { Fit, Layout, Alignment, useRive, useStateMachineInput } from "@rive-app/react-canvas";
import { useEffect, useRef } from "react";
import { COAT_ORDER } from "@/lib/game";
import { pointer, trackPointer } from "@/lib/pointer";
import type { DogEngineProps } from "./types";

export const RIVE_SRC = "/rive/teckel.riv";
export const STATE_MACHINE = "DachshundStateMachine";

const ATTACK_POSES = new Set(["attack"]);

type SMInput = ReturnType<typeof useStateMachineInput>;

/** Les inputs Rive sont des objets mutables : on les pilote via ce setter. */
function setInput(input: SMInput, value: number | boolean) {
  if (input) input.value = value;
}

/**
 * Rendu Rive : le fichier /rive/teckel.riv est piloté par la State Machine
 * « DachshundStateMachine » (voir public/rive/README.md pour les inputs).
 */
export default function RiveDog({
  coat,
  pose = "stand",
  attackType = 0,
  lookAtPointer = false,
  flip = false,
  className = "",
  title,
  onError,
}: DogEngineProps & { onError: () => void }) {
  const { rive, RiveComponent } = useRive({
    src: RIVE_SRC,
    stateMachines: STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.BottomCenter }),
    onLoadError: () => onError(),
  });

  const isWalking = useStateMachineInput(rive, STATE_MACHINE, "isWalking", false);
  const isRunning = useStateMachineInput(rive, STATE_MACHINE, "isRunning", false);
  const isEating = useStateMachineInput(rive, STATE_MACHINE, "isEating");
  const isPetted = useStateMachineInput(rive, STATE_MACHINE, "isPetted", false);
  const isSleeping = useStateMachineInput(rive, STATE_MACHINE, "isSleeping", false);
  const isBarking = useStateMachineInput(rive, STATE_MACHINE, "isBarking");
  const attack = useStateMachineInput(rive, STATE_MACHINE, "attackType", 0);
  const lookX = useStateMachineInput(rive, STATE_MACHINE, "lookX", 50);
  const lookY = useStateMachineInput(rive, STATE_MACHINE, "lookY", 50);
  const coatIndex = useStateMachineInput(rive, STATE_MACHINE, "coatIndex", 0);

  useEffect(() => {
    setInput(isWalking, pose === "walk");
    setInput(isRunning, pose === "run");
    setInput(isPetted, pose === "petted");
    setInput(isSleeping, pose === "sleep");
    setInput(attack, ATTACK_POSES.has(pose) ? attackType : 0);
    if (pose === "eat") isEating?.fire();
    if (pose === "bark") isBarking?.fire();
  }, [pose, attackType, isWalking, isRunning, isPetted, isSleeping, attack, isEating, isBarking]);

  useEffect(() => {
    setInput(coatIndex, COAT_ORDER.indexOf(coat));
  }, [coat, coatIndex]);

  // Suivi du curseur : lookX / lookY de 0 à 100 autour du teckel
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!lookAtPointer || !lookX || !lookY) return;
    trackPointer();
    let raf = 0;
    const loop = () => {
      const r = box.current?.getBoundingClientRect();
      if (r && pointer.at) {
        const nx = ((pointer.x - r.left) / r.width) * 100;
        setInput(lookX, Math.max(0, Math.min(100, flip ? 100 - nx : nx)));
        setInput(lookY, Math.max(0, Math.min(100, ((pointer.y - r.top) / r.height) * 100)));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [lookAtPointer, lookX, lookY, flip]);

  return (
    <div
      ref={box}
      className={className}
      style={{ aspectRatio: "360 / 230", ...(flip ? { transform: "scaleX(-1)" } : {}) }}
      role="img"
      aria-label={title ?? "Teckel"}
    >
      <RiveComponent />
    </div>
  );
}
