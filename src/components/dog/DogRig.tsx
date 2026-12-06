"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useId, useRef } from "react";
import { COATS, type CoatPalette, type WearableId } from "@/lib/game";
import { pointer, trackPointer } from "@/lib/pointer";
import type { DogEngineProps } from "./types";

/** Pivot en coordonnées du viewBox (et non de la boîte de l'élément). */
const pivot = (x: number, y: number) => ({ originX: `${x}px`, originY: `${y}px`, transformBox: "view-box" as const });

const W = 360;
const H = 230;
/** Hanche arrière et épaule (articulations des pattes). */
const R = { x: 108, y: 148 };
const F = { x: 236, y: 148 };
const EYE = { x: 294, y: 64 };
const TAU = Math.PI * 2;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * Teckel vectoriel articulé, multi-calques, animé à chaque frame :
 * cycle de marche et de course, oreilles à inertie (ressort), queue dont la
 * vitesse suit le bonheur, respiration, regard qui suit le curseur ou le doigt.
 */
export default function DogRig({
  coat,
  fur = "short",
  accessories = [],
  pose = "stand",
  expression = "neutral",
  happiness = 60,
  attackType = 0,
  lookAtPointer = false,
  flip = false,
  className = "",
  title,
}: DogEngineProps) {
  if (pose === "sleep") return <SleepingDog coat={COATS[coat]} long={fur === "long"} className={className} flip={flip} title={title} />;
  return (
    <AwakeDog
      coat={coat}
      fur={fur}
      accessories={accessories}
      pose={pose}
      expression={expression}
      happiness={happiness}
      attackType={attackType}
      lookAtPointer={lookAtPointer}
      flip={flip}
      className={className}
      title={title}
    />
  );
}

function AwakeDog({
  coat,
  fur = "short",
  accessories = [],
  pose = "stand",
  expression = "neutral",
  happiness = 60,
  attackType = 0,
  lookAtPointer = false,
  flip = false,
  className = "",
  title,
}: DogEngineProps) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const c = COATS[coat];
  const long = fur === "long";
  const has = (a: WearableId) => accessories.includes(a);
  const svgRef = useRef<SVGSVGElement>(null);

  // ── Valeurs animées (aucun re-rendu React pendant l'animation) ──
  const rootX = useMotionValue(0);
  const rootY = useMotionValue(0);
  const stretch = useMotionValue(1);
  const sitRot = useMotionValue(0);
  const bowRot = useMotionValue(0);
  const breathe = useMotionValue(1);
  const headRot = useMotionValue(0);
  const tailRot = useMotionValue(10);
  const earTarget = useMotionValue(0);
  const earRot = useSpring(earTarget, { stiffness: 150, damping: 6, mass: 0.6 });
  const trinket = useSpring(earTarget, { stiffness: 90, damping: 4, mass: 0.8 });
  const pupilTX = useMotionValue(0);
  const pupilTY = useMotionValue(0);
  const pupilX = useSpring(pupilTX, { stiffness: 220, damping: 22 });
  const pupilY = useSpring(pupilTY, { stiffness: 220, damping: 22 });
  const lid = useMotionValue(1);
  const legs = {
    rh: useMotionValue(0),
    rk: useMotionValue(0),
    fh: useMotionValue(0),
    fk: useMotionValue(0),
    rh2: useMotionValue(0),
    rk2: useMotionValue(0),
    fh2: useMotionValue(0),
    fk2: useMotionValue(0),
  };
  const shadowScale = useTransform(rootY, [-24, 0], [0.7, 1]);
  const pupilsTranslate = useTransform([pupilX, pupilY], ([x, y]) => `translate(${x}px, ${y}px)`);

  const st = useRef({ phase: 0, tail: 0, blinkAt: 2, blinkEnd: 0, lastY: 0, wanderAt: 0, wx: 0, wy: 0 });

  useAnimationFrame((time, delta) => {
    const t = time / 1000;
    const dt = Math.min(0.05, delta / 1000);
    const s = st.current;
    const k = reduce ? 0.25 : 1;
    const ease = (mv: MotionValue<number>, target: number, speed = 9) =>
      mv.set(mv.get() + (target - mv.get()) * (1 - Math.exp(-dt * speed)));

    const joy = clamp(happiness, 0, 100) / 100;
    let tailHz = 0.5 + joy * 4.2;
    let tailAmp = 8 + joy * 18;
    let tailBase = 8;
    let earBase = 0;
    let head = 0;
    let sit = 0;
    let bow = 0;
    let y = 0;
    let x = 0;
    let str = 1;
    const L = { rh: 0, rk: 0, fh: 0, fk: 0, rh2: 0, rk2: 0, fh2: 0, fk2: 0 };

    const gait = pose === "walk" ? { hz: 2.1, hip: 22, knee: 30 } : pose === "run" ? { hz: 3.3, hip: 36, knee: 42 } : null;
    if (gait) s.phase += dt * gait.hz * TAU * (reduce ? 0.5 : 1);
    const ph = s.phase;

    switch (pose) {
      case "walk": {
        const a = -Math.sin(ph) * gait!.hip * k;
        const b = -Math.sin(ph + Math.PI) * gait!.hip * k;
        L.rh = a;
        L.fh2 = a;
        L.fh = b;
        L.rh2 = b;
        L.rk = Math.max(0, Math.cos(ph)) * gait!.knee * k;
        L.fk2 = L.rk;
        L.fk = Math.max(0, Math.cos(ph + Math.PI)) * gait!.knee * k;
        L.rk2 = L.fk;
        y = -Math.abs(Math.sin(ph)) * 2.5 * k;
        head = Math.sin(ph * 2) * 1.5 * k;
        tailHz = Math.max(tailHz, 2.5);
        earBase = 6;
        break;
      }
      case "run": {
        const front = -Math.sin(ph) * gait!.hip * k;
        const front2 = -Math.sin(ph + 0.6) * gait!.hip * k;
        const rear = -Math.sin(ph + Math.PI) * gait!.hip * k;
        const rear2 = -Math.sin(ph + Math.PI + 0.6) * gait!.hip * k;
        L.fh = front;
        L.fh2 = front2;
        L.rh = rear;
        L.rh2 = rear2;
        L.fk = Math.max(0, Math.cos(ph)) * gait!.knee * k;
        L.fk2 = Math.max(0, Math.cos(ph + 0.6)) * gait!.knee * k;
        L.rk = Math.max(0, Math.cos(ph + Math.PI)) * gait!.knee * k;
        L.rk2 = Math.max(0, Math.cos(ph + Math.PI + 0.6)) * gait!.knee * k;
        y = -Math.max(0, Math.sin(ph)) * 7 * k;
        bow = Math.sin(ph) * 3 * k;
        str = 1 + Math.sin(ph) * 0.03 * k;
        earBase = 30;
        tailBase = 0;
        tailHz = 4.5;
        break;
      }
      case "sit": {
        sit = -17;
        L.rh = -52;
        L.rk = 100;
        L.rh2 = -48;
        L.rk2 = 96;
        L.fh = 17;
        L.fh2 = 15;
        head = 7;
        break;
      }
      case "eat": {
        head = 30 + Math.sin(t * TAU * 3) * 4 * k;
        L.fh = -6;
        L.fh2 = 4;
        tailHz = Math.max(tailHz, 3);
        earBase = 8;
        break;
      }
      case "bark": {
        const pulse = Math.max(0, Math.sin(t * TAU * 1.6));
        head = -10 - pulse * 8 * k;
        y = -pulse * 3 * k;
        earBase = -10;
        tailHz = Math.max(tailHz, 3.5);
        break;
      }
      case "petted": {
        head = 9 + Math.sin(t * 1.6) * 3 * k;
        tailHz = 5;
        tailAmp = 24;
        earBase = 10;
        break;
      }
      case "hop": {
        const air = Math.max(0, Math.sin(t * TAU * 1.7));
        y = -air * 18 * k;
        L.fh = -26 * air;
        L.fk = 34 * air;
        L.fh2 = -22 * air;
        L.fk2 = 30 * air;
        L.rh = 26 * air;
        L.rk = -12 * air;
        L.rh2 = 22 * air;
        L.rk2 = -10 * air;
        head = -5 * air;
        tailHz = 5;
        tailAmp = 26;
        break;
      }
      case "dig": {
        bow = 10;
        head = 20;
        L.fh = -30 + Math.sin(t * TAU * 5) * 35 * k;
        L.fk = 50;
        L.fh2 = -30 + Math.sin(t * TAU * 5 + Math.PI) * 35 * k;
        L.fk2 = 50;
        L.rh = -6;
        L.rh2 = 6;
        tailHz = 4;
        tailBase = 20;
        break;
      }
      case "fight":
      case "attack": {
        bow = 9;
        L.fh = -28;
        L.fk = 42;
        L.fh2 = -24;
        L.fk2 = 40;
        L.rh = 8;
        L.rh2 = 4;
        y = Math.sin(t * TAU * 2.2) * 2 * k;
        earBase = -14;
        tailBase = 26;
        tailHz = 4;
        if (pose === "attack" && attackType === 1) {
          const lunge = Math.pow(Math.max(0, Math.sin(t * TAU * 1.2)), 3);
          x = 38 * lunge * k;
          str = 1 + 0.14 * lunge * k;
          earBase = 26 * lunge;
          L.fh = -28 - 22 * lunge;
          L.rh = 8 + 26 * lunge;
        } else if (pose === "attack" && attackType === 2) {
          const jolt = Math.max(0, Math.sin(t * TAU * 2));
          head = -14 * jolt * k;
          y -= 4 * jolt * k;
        } else if (pose === "attack" && attackType === 3) {
          bow = 0;
          sit = -17;
          L.rh = -52;
          L.rk = 100;
          L.rh2 = -48;
          L.rk2 = 96;
          L.fh = 17;
          L.fk = 0;
          L.fh2 = 15;
          L.fk2 = 0;
          head = 14 + Math.sin(t * 2) * 2;
          earBase = 12;
          tailHz = 1.2;
          tailBase = -10;
        }
        break;
      }
      case "hurt": {
        x = -10 * Math.abs(Math.sin(t * TAU * 1.2)) * k;
        head = 12;
        earBase = 22;
        tailBase = -32;
        tailAmp = 4;
        tailHz = 1;
        L.fh = 10;
        L.rh = -8;
        break;
      }
      default:
        break;
    }

    if (expression === "sad") {
      head += 8;
      earBase += 10;
      tailBase = -32;
      tailAmp *= 0.3;
      tailHz = Math.min(tailHz, 0.8);
    } else if (expression === "think") {
      head -= 9;
    } else if (expression === "excited") {
      tailHz = Math.max(tailHz, 4.6);
    }

    // Regard : les pupilles (et un peu la tête) suivent le curseur
    const svg = svgRef.current;
    const tracking = lookAtPointer && pointer.at > 0 && performance.now() - pointer.at < 6000;
    if (svg && tracking && pose !== "eat" && pose !== "petted") {
      const r = svg.getBoundingClientRect();
      const ex = r.left + ((flip ? W - EYE.x : EYE.x) / W) * r.width;
      const ey = r.top + (EYE.y / H) * r.height;
      let dx = pointer.x - ex;
      const dy = pointer.y - ey;
      if (flip) dx = -dx;
      const d = Math.hypot(dx, dy) || 1;
      const mag = Math.min(1, d / 140);
      pupilTX.set((dx / d) * mag * 3.4);
      pupilTY.set((dy / d) * mag * 2.8);
      if (pose === "stand" || pose === "sit" || pose === "fight") head += clamp(dy / 280, -1, 1) * 9 * k;
    } else if (t > s.wanderAt) {
      s.wanderAt = t + 1.8 + Math.random() * 2.6;
      s.wx = (Math.random() - 0.3) * 3;
      s.wy = (Math.random() - 0.5) * 2;
      pupilTX.set(s.wx);
      pupilTY.set(s.wy);
    }

    // Clignement des yeux
    if (t > s.blinkAt) {
      s.blinkEnd = t + 0.13;
      s.blinkAt = t + 2.6 + Math.random() * 3.5;
    }
    lid.set(t < s.blinkEnd ? 0.12 : 1);

    // Queue : battement proportionnel au bonheur
    s.tail += dt * tailHz * TAU * (reduce ? 0.4 : 1);
    ease(tailRot, tailBase + Math.sin(s.tail) * tailAmp * k, 18);

    ease(sitRot, sit, 7);
    ease(bowRot, bow, 8);
    ease(headRot, head, 10);
    ease(rootX, x, 14);
    rootY.set(y);
    stretch.set(str);
    breathe.set(1 + Math.sin(t * TAU * 0.32) * 0.014 * k);
    for (const key of Object.keys(L) as (keyof typeof L)[]) ease(legs[key], L[key], gait ? 30 : 9);

    // Oreilles : la cible dépend du mouvement du corps, le ressort fait le reste
    const vy = (y - s.lastY) / Math.max(dt, 0.001);
    s.lastY = y;
    earTarget.set(earBase + clamp(vy * 0.06, -18, 18) + headRot.get() * 0.35);
  });

  useEffect(() => {
    if (lookAtPointer) trackPointer();
  }, [lookAtPointer]);

  const eyes: "open" | "closed" | "squint" | "big" =
    pose === "petted" || pose === "eat"
      ? "closed"
      : pose === "hurt"
        ? "squint"
        : pose === "attack" && attackType === 3
          ? "big"
          : "open";
  const mouth: "smile" | "open" | "bark" | "sad" =
    pose === "bark" || (pose === "attack" && attackType === 2)
      ? "bark"
      : pose === "hurt" || expression === "sad"
        ? "sad"
        : expression === "happy" || expression === "excited" || pose === "hop" || pose === "run" || pose === "fight" || pose === "attack"
          ? "open"
          : "smile";

  const thigh = c.body;
  const shin = c.tan ?? c.body;
  const paw = c.tan ?? c.shade;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      role="img"
      aria-label={title ?? `Teckel ${c.label}`}
      overflow="visible"
    >
      <defs>
        <clipPath id={`body-${uid}`}>
          <rect x="76" y="100" width="190" height="62" rx="31" />
          <ellipse cx="236" cy="138" rx="34" ry="28" />
        </clipPath>
      </defs>

      <motion.ellipse cx="176" cy="214" rx="124" ry="9" fill="#4a3b33" opacity="0.13" style={{ scaleX: shadowScale, ...pivot(176, 214) }} />

      <motion.g style={{ x: rootX, y: rootY }}>
        <motion.g style={{ rotate: sitRot, ...pivot(F.x, F.y) }}>
          <motion.g style={{ rotate: bowRot, scaleX: stretch, ...pivot(R.x, R.y) }}>
            {/* Queue */}
            <motion.g style={{ rotate: tailRot, ...pivot(84, 116) }}>
              {long ? (
                <path
                  d="M86 118 Q60 108 46 76 Q40 66 44 58 Q50 70 56 70 Q46 58 52 46 Q60 66 70 74 Q66 62 72 56 Q76 80 92 108 Z"
                  fill={c.body}
                />
              ) : (
                <path d="M86 116 Q60 104 48 74" stroke={c.body} strokeWidth="11" strokeLinecap="round" fill="none" />
              )}
            </motion.g>

            {/* Pattes du fond (plus sombres) */}
            <Leg jx={R.x + 14} jy={R.y} hip={legs.rh2} knee={legs.rk2} thigh={c.shade} shin={c.shade} paw={c.shade} w={18} />
            <Leg jx={F.x - 12} jy={F.y} hip={legs.fh2} knee={legs.fk2} thigh={c.shade} shin={c.shade} paw={c.shade} w={16} />

            {/* Corps qui respire */}
            <motion.g style={{ scaleY: breathe, ...pivot(170, 162) }}>
              <rect x="76" y="100" width="190" height="62" rx="31" fill={c.body} />
              <ellipse cx="236" cy="138" rx="34" ry="28" fill={c.body} />
              <g clipPath={`url(#body-${uid})`}>
                <ellipse cx="166" cy="106" rx="84" ry="8" fill="#fff" opacity="0.13" />
                {c.tan && <ellipse cx="250" cy="152" rx="26" ry="18" fill={c.tan} />}
                {c.spots && (
                  <g fill={c.spots} opacity="0.85">
                    <circle cx="104" cy="118" r="8" />
                    <circle cx="138" cy="108" r="5" />
                    <circle cx="164" cy="136" r="9" />
                    <circle cx="196" cy="114" r="6" />
                    <circle cx="126" cy="146" r="4.5" />
                    <circle cx="214" cy="140" r="5" />
                  </g>
                )}
                {c.stripes && (
                  <g stroke={c.stripes} strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.55">
                    {[96, 114, 132, 150, 168, 186, 204, 222].map((sx) => (
                      <path key={sx} d={`M${sx} 100 q-6 18 2 30 q6 12 -2 32`} />
                    ))}
                  </g>
                )}
                <ellipse cx="168" cy="164" rx="92" ry="11" fill={c.shade} opacity="0.4" />
                {has("sailor_sweater") && <SailorSweater />}
              </g>
              {long && (
                <path
                  d="M92 156 q6 16 12 3 q6 16 12 3 q6 16 12 3 q6 16 12 3 q6 16 12 3 q6 16 12 3 q6 16 12 3 q6 16 12 3 q6 16 12 3 q6 14 12 2 L212 150 Z"
                  fill={c.body}
                />
              )}
            </motion.g>

            {/* Pattes de devant */}
            <Leg jx={R.x} jy={R.y} hip={legs.rh} knee={legs.rk} thigh={thigh} shin={shin} paw={paw} w={20} />
            <Leg jx={F.x} jy={F.y} hip={legs.fh} knee={legs.fk} thigh={thigh} shin={shin} paw={paw} w={18} feather={long ? c.body : undefined} />

            {/* Cou */}
            <path d="M222 112 Q244 64 274 60 L292 98 Q266 132 238 138 Z" fill={c.body} />
            {c.tan && <path d="M246 136 Q262 128 276 112 L284 118 Q270 138 250 142 Z" fill={c.tan} opacity="0.9" />}
            <NeckAccessories has={has} trinket={trinket} />

            {/* Tête */}
            <motion.g style={{ rotate: headRot, ...pivot(258, 100) }}>
              <circle cx="284" cy="70" r="29" fill={c.body} />
              <ellipse cx="316" cy="86" rx="26" ry="14.5" fill={c.muzzle} />
              {c.spots && <circle cx="272" cy="56" r="5" fill={c.spots} opacity="0.85" />}
              {c.stripes && (
                <path d="M268 48 q4 8 0 16 M278 44 q4 8 0 16" stroke={c.stripes} strokeWidth="3" opacity="0.5" fill="none" />
              )}
              {c.tan && <ellipse cx="297" cy="52" rx="4.6" ry="2.8" fill={c.tan} />}

              {/* Truffe */}
              <ellipse cx="340" cy="80" rx="7.5" ry="6" fill={c.nose} />
              <ellipse cx="342" cy="78" rx="2.2" ry="1.4" fill="#fff" opacity="0.5" />

              {/* Bouche */}
              {mouth === "open" && (
                <g>
                  <path d="M318 94 Q328 110 339 93 Z" fill="#8c2f45" />
                  <path d="M323 99 Q328 113 334 100 Z" fill="#ff8fa8" />
                </g>
              )}
              {mouth === "bark" && (
                <g>
                  <path d="M314 92 Q326 118 342 90 Z" fill="#8c2f45" />
                  <path d="M320 100 Q327 112 334 102 Z" fill="#ff8fa8" />
                  <path d="M318 93 l3 5 l3 -5 M334 92 l3 5 l3 -5" fill="#fff" />
                </g>
              )}
              {mouth === "smile" && <path d="M320 94 Q328 100 336 94" stroke="#2a1e1c" strokeWidth="2.2" fill="none" strokeLinecap="round" />}
              {mouth === "sad" && <path d="M321 98 Q329 93 336 98" stroke="#2a1e1c" strokeWidth="2.2" fill="none" strokeLinecap="round" />}

              {/* Joue */}
              <ellipse cx="304" cy="84" rx="6.5" ry="3.8" fill="#ff9db6" opacity={pose === "petted" ? 0.85 : 0.5} />

              {/* Œil */}
              {eyes === "closed" && <path d="M287 66 Q294 58 301 66" stroke="#1c1412" strokeWidth="2.8" fill="none" strokeLinecap="round" />}
              {eyes === "squint" && <path d="M287 60 L298 65 L287 70" stroke="#1c1412" strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
              {(eyes === "open" || eyes === "big") && (
                <motion.g style={{ scaleY: lid, ...pivot(EYE.x, EYE.y) }}>
                  <ellipse cx={EYE.x} cy={EYE.y} rx={eyes === "big" ? 9 : 7} ry={eyes === "big" ? 9.5 : 7.6} fill="#fffdf9" />
                  <motion.g style={{ transform: pupilsTranslate }}>
                    <circle cx={EYE.x} cy={EYE.y} r={eyes === "big" ? 7.4 : 5.4} fill="#1c1412" />
                    <circle cx={EYE.x + 2} cy={EYE.y - 2.4} r={eyes === "big" ? 2.8 : 1.9} fill="#fff" />
                    {eyes === "big" && <circle cx={EYE.x - 2.6} cy={EYE.y + 2.6} r="1.4" fill="#fff" />}
                  </motion.g>
                </motion.g>
              )}
              {(expression === "sad" || pose === "hurt") && (
                <path d="M286 52 L300 56" stroke="#1c1412" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
              )}

              {has("round_glasses") && (
                <g>
                  <circle cx={EYE.x} cy={EYE.y} r="11.5" stroke="#5b4636" strokeWidth="2.6" fill="#fff" fillOpacity="0.15" />
                  <path d="M283 62 L266 58" stroke="#5b4636" strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M288 58 Q292 55 296 56" stroke="#fff" strokeWidth="1.5" fill="none" opacity="0.8" />
                </g>
              )}

              {/* Oreille tombante, sur ressort */}
              <motion.g style={{ rotate: earRot, ...pivot(272, 48) }}>
                <path d="M274 44 C252 46 243 72 247 104 C249 118 267 119 271 106 C276 88 286 60 274 44 Z" fill={c.ear} />
                {long && (
                  <path d="M246 98 q1 18 8 7 q3 15 9 4 q4 13 9 -3 L270 104 Q262 116 250 110 Z" fill={c.ear} />
                )}
              </motion.g>

              <HeadAccessories has={has} trinket={trinket} />
            </motion.g>

            {/* Effets d'attaque */}
            {pose === "attack" && attackType === 2 && <SoundRings />}
            {pose === "bark" && <BarkText />}
            {pose === "attack" && attackType === 3 && <PuppyHearts />}
          </motion.g>
        </motion.g>
      </motion.g>
    </svg>
  );
}

function Leg({
  jx,
  jy,
  hip,
  knee,
  thigh,
  shin,
  paw,
  w,
  feather,
}: {
  jx: number;
  jy: number;
  hip: MotionValue<number>;
  knee: MotionValue<number>;
  thigh: string;
  shin: string;
  paw: string;
  w: number;
  feather?: string;
}) {
  return (
    <motion.g style={{ rotate: hip, ...pivot(jx, jy) }}>
      <rect x={jx - w / 2} y={jy - 10} width={w} height={42} rx={w / 2} fill={thigh} />
      {feather && <path d={`M${jx - w / 2} ${jy + 4} q-9 10 -3 22 q4 -4 6 -2 Z`} fill={feather} />}
      <motion.g style={{ rotate: knee, ...pivot(jx, jy + 28) }}>
        <rect x={jx - 7.5} y={jy + 22} width={15} height={32} rx={7.5} fill={shin} />
        <ellipse cx={jx + 4} cy={jy + 56} rx={12} ry={6.5} fill={paw} />
      </motion.g>
    </motion.g>
  );
}

function SailorSweater() {
  return (
    <g>
      <rect x="140" y="96" width="130" height="72" fill="#fdf8ef" />
      {[104, 116, 128, 140, 152].map((y) => (
        <rect key={y} x="140" y={y} width="130" height="5.5" fill="#2f4a7a" />
      ))}
      <rect x="138" y="96" width="7" height="72" fill="#2f4a7a" />
    </g>
  );
}

function NeckAccessories({ has, trinket }: { has: (a: WearableId) => boolean; trinket: MotionValue<number> }) {
  return (
    <>
      {has("gold_collar") && (
        <g>
          <path d="M240 102 Q258 124 282 112" stroke="#c9962a" strokeWidth="7" strokeLinecap="round" fill="none" />
          <motion.g style={{ rotate: trinket, ...pivot(262, 118) }}>
            <circle cx="262" cy="128" r="7" fill="#f2c14e" stroke="#c9962a" strokeWidth="1.6" />
            <path d="M259 128 l2 2 l4 -4" stroke="#fff6dc" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          </motion.g>
        </g>
      )}
      {has("red_scarf") && (
        <g>
          <path d="M236 100 Q258 124 284 108" stroke="#d9443a" strokeWidth="9" strokeLinecap="round" fill="none" />
          <motion.path d="M244 112 L258 150 L272 114 Z" fill="#d9443a" style={{ rotate: trinket, ...pivot(258, 114) }} />
          <g fill="#fff" opacity="0.85">
            <circle cx="252" cy="112" r="1.8" />
            <circle cx="266" cy="116" r="1.8" />
            <circle cx="276" cy="108" r="1.8" />
          </g>
        </g>
      )}
      {has("bow_tie") && (
        <g>
          <path d="M244 104 Q262 122 284 110" stroke="#fdf8ef" strokeWidth="4" fill="none" />
          <motion.g style={{ rotate: trinket, ...pivot(264, 120) }}>
            <path d="M264 120 L248 110 L248 130 Z" fill="#e86f86" />
            <path d="M264 120 L280 110 L280 130 Z" fill="#e86f86" />
            <circle cx="264" cy="120" r="4.5" fill="#c9506a" />
          </motion.g>
        </g>
      )}
      {has("duo_scarf") && (
        <g>
          <path d="M238 100 Q258 124 284 108" stroke="#8fd6b3" strokeWidth="11" strokeLinecap="round" fill="none" />
          <motion.g style={{ rotate: trinket, ...pivot(246, 110) }}>
            <path d="M242 108 L232 146 L246 148 L252 112 Z" fill="#8fd6b3" />
            <path d="M236 126 L249 128 M234 136 L247 138" stroke="#ffd6e0" strokeWidth="3" />
          </motion.g>
          <path d="M246 104 Q258 116 276 108" stroke="#ffd6e0" strokeWidth="3" fill="none" strokeDasharray="5 5" />
        </g>
      )}
    </>
  );
}

function HeadAccessories({ has, trinket }: { has: (a: WearableId) => boolean; trinket: MotionValue<number> }) {
  return (
    <>
      {has("hachimaki") && (
        <g>
          <path d="M258 52 Q284 34 312 50" stroke="#ff9db6" strokeWidth="10" strokeLinecap="round" fill="none" />
          <circle cx="286" cy="42" r="5" fill="#fffdf9" />
          <circle cx="286" cy="42" r="2.6" fill="#e86f86" />
          <motion.g style={{ rotate: trinket, ...pivot(258, 54) }}>
            <path d="M258 54 L230 44 L236 58 Z" fill="#ff9db6" />
            <path d="M258 54 L232 66 L242 70 Z" fill="#ffb8c9" />
          </motion.g>
        </g>
      )}
      {has("beret") && (
        <g>
          <ellipse cx="280" cy="42" rx="27" ry="10" fill="#e86f86" transform="rotate(-10 280 42)" />
          <ellipse cx="283" cy="38" rx="21" ry="7" fill="#f08aa0" transform="rotate(-10 283 38)" />
          <rect x="280" y="26" width="4" height="8" rx="2" fill="#c9506a" />
        </g>
      )}
      {has("champion_crown") && (
        <g>
          <path d="M262 44 L266 20 L276 34 L284 16 L292 34 L302 20 L304 44 Z" fill="#f2c14e" stroke="#c9962a" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="284" cy="36" r="3.4" fill="#e86f86" />
          <circle cx="270" cy="38" r="2.4" fill="#8fd6b3" />
          <circle cx="298" cy="38" r="2.4" fill="#b99ce3" />
        </g>
      )}
    </>
  );
}

function SoundRings() {
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <motion.path
          key={i}
          d="M352 70 Q366 88 352 106"
          stroke="#b99ce3"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          initial={{ opacity: 0, x: 0, scale: 0.6 }}
          animate={{ opacity: [0, 1, 0], x: [0, 26, 44], scale: [0.6, 1.1, 1.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.3 }}
          style={pivot(352, 88)}
        />
      ))}
    </g>
  );
}

function BarkText() {
  return (
    <motion.text
      x="330"
      y="40"
      fontSize="22"
      fontWeight="900"
      fill="#e08e76"
      initial={{ opacity: 0, scale: 0.4 }}
      animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1.15, 1, 0.9], y: [0, -6, -8, -12] }}
      transition={{ duration: 0.9, repeat: Infinity, repeatDelay: 0.3 }}
      style={pivot(350, 34)}
    >
      Wouf !
    </motion.text>
  );
}

function PuppyHearts() {
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <motion.text
          key={i}
          x={300 + i * 16}
          y={30}
          fontSize={14 + i * 3}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0], y: [0, -16, -28] }}
          transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.45 }}
        >
          💗
        </motion.text>
      ))}
    </g>
  );
}

function SleepingDog({
  coat: c,
  long,
  className,
  flip,
  title,
}: {
  coat: CoatPalette;
  long: boolean;
  className: string;
  flip: boolean;
  title?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      role="img"
      aria-label={title ?? "Teckel endormi sous sa couverture"}
      overflow="visible"
    >
      <ellipse cx="180" cy="212" rx="118" ry="9" fill="#4a3b33" opacity="0.12" />
      <motion.g
        style={pivot(180, 208)}
        animate={reduce ? {} : { scaleY: [1, 1.04, 1], scaleX: [1, 1.01, 1] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <ellipse cx="174" cy="168" rx="96" ry="42" fill={c.body} />
        {long ? (
          <path d="M92 172 Q66 150 92 136 Q84 150 98 156 Z" fill={c.body} />
        ) : (
          <path d="M92 170 Q70 150 94 138" stroke={c.body} strokeWidth="10" strokeLinecap="round" fill="none" />
        )}
        <ellipse cx="254" cy="166" rx="36" ry="25" fill={c.body} />
        <ellipse cx="286" cy="176" rx="23" ry="12.5" fill={c.muzzle} />
        <ellipse cx="306" cy="173" rx="6.5" ry="5.2" fill={c.nose} />
        <path d="M250 164 Q258 170 266 164" stroke="#1c1412" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <ellipse cx="274" cy="178" rx="6" ry="3.5" fill="#ff9db6" opacity="0.55" />
        <path d="M236 148 C218 152 214 178 226 192 C236 198 246 182 244 162 Z" fill={c.ear} />
        {long && <path d="M222 186 q2 12 8 4 q4 10 8 0 L240 184 Z" fill={c.ear} />}
        {/* Couverture */}
        <path
          d="M80 182 Q82 126 162 122 Q228 122 236 158 Q240 192 220 204 L96 206 Q74 202 80 182 Z"
          fill="#ffd6e0"
          stroke="#ff9db6"
          strokeWidth="3"
        />
        <g fill="#fffdf9">
          <circle cx="120" cy="160" r="6" />
          <circle cx="162" cy="144" r="5" />
          <circle cx="198" cy="164" r="6" />
          <circle cx="144" cy="186" r="5" />
          <circle cx="188" cy="190" r="4" />
        </g>
        <path
          d="M96 204 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0"
          stroke="#ff9db6"
          strokeWidth="3"
          fill="none"
        />
      </motion.g>
      {[0, 1, 2].map((i) => (
        <motion.text
          key={i}
          x={284 + i * 14}
          y={128 - i * 18}
          fontSize={15 + i * 4}
          fontWeight="900"
          fill="#b99ce3"
          style={flip ? { transform: "scaleX(-1)", transformBox: "fill-box", transformOrigin: "center" } : undefined}
          animate={reduce ? {} : { opacity: [0, 1, 0], y: [0, -10, -18] }}
          transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.6 }}
        >
          z
        </motion.text>
      ))}
    </svg>
  );
}
