"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useId } from "react";
import { COATS, type AccessoryId, type Coat } from "@/lib/game";

export type DogMood =
  | "idle"
  | "happy"
  | "excited"
  | "petting"
  | "eating"
  | "thinking"
  | "sad_supportive"
  | "sleeping"
  | "attack"
  | "hurt";

/** Pivot en coordonnées du viewBox (et non de la boîte de l'élément). */
const pivot = (x: number, y: number) => ({ originX: `${x}px`, originY: `${y}px`, transformBox: "view-box" as const });

const TAIL: Record<DogMood, { amp: number; dur: number }> = {
  idle: { amp: 12, dur: 0.9 },
  happy: { amp: 22, dur: 0.28 },
  excited: { amp: 26, dur: 0.2 },
  petting: { amp: 24, dur: 0.24 },
  eating: { amp: 18, dur: 0.4 },
  thinking: { amp: 8, dur: 1.4 },
  sad_supportive: { amp: 5, dur: 2 },
  sleeping: { amp: 0, dur: 1 },
  attack: { amp: 26, dur: 0.18 },
  hurt: { amp: 4, dur: 1.6 },
};

/**
 * Teckel en SVG, vu de profil (tourné vers la droite).
 * Corps long et souple, oreilles qui rebondissent, queue qui remue
 * d'autant plus vite qu'il est content.
 */
export default function Dachshund({
  coat,
  mood = "idle",
  accessories = [],
  className = "",
  flip = false,
  title,
}: {
  coat: Coat;
  mood?: DogMood;
  accessories?: AccessoryId[];
  className?: string;
  flip?: boolean;
  title?: string;
}) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const c = COATS[coat];
  const has = (a: AccessoryId) => accessories.includes(a);
  const muzzle = coat === "black_tan" ? c.tan : c.body;
  const tail = TAIL[mood];
  const eyesClosed = mood === "petting" || mood === "eating";
  const open = mood === "happy" || mood === "excited" || mood === "petting" || mood === "attack";

  if (mood === "sleeping") return <SleepingDog coat={coat} className={className} flip={flip} title={title} />;

  const headRotate =
    mood === "eating" ? [18, 24, 18] : mood === "thinking" ? -9 : mood === "sad_supportive" || mood === "hurt" ? 7 : 0;
  const bodyAnim =
    reduce
      ? {}
      : mood === "excited"
        ? { y: [0, -16, 0], transition: { duration: 0.5, repeat: Infinity, ease: "easeOut" as const } }
        : mood === "attack"
          ? { x: [0, 26, 0], transition: { duration: 0.45, repeat: Infinity, repeatDelay: 0.2 } }
          : mood === "hurt"
            ? { x: [0, -8, 6, -4, 0], transition: { duration: 0.5, repeat: Infinity, repeatDelay: 0.6 } }
            : { scaleY: [1, 1.015, 1], transition: { duration: 2.6, repeat: Infinity, ease: "easeInOut" as const } };

  return (
    <svg
      viewBox="0 0 330 200"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      role="img"
      aria-label={title ?? `Teckel ${c.label}`}
    >
      <defs>
        <clipPath id={`body-${uid}`}>
          <rect x="62" y="82" width="172" height="62" rx="31" />
        </clipPath>
      </defs>

      {/* Ombre */}
      <ellipse cx="170" cy="178" rx="122" ry="9" fill="#4a3b33" opacity="0.12" />

      <motion.g style={pivot(170, 170)} animate={bodyAnim}>
        {/* Queue */}
        <motion.g
          style={pivot(68, 100)}
          animate={reduce || tail.amp === 0 ? { rotate: 0 } : { rotate: [-tail.amp, tail.amp, -tail.amp] }}
          transition={{ duration: tail.dur, repeat: Infinity, ease: "easeInOut" }}
        >
          {c.longHair ? (
            <path d="M70 100 Q44 92 30 60 Q40 70 46 70 Q38 58 40 48 Q52 72 74 92 Z" fill={c.body} />
          ) : (
            <path d="M70 100 Q44 90 32 62" stroke={c.body} strokeWidth="10" strokeLinecap="round" fill="none" />
          )}
        </motion.g>

        {/* Pattes du fond */}
        <rect x="98" y="122" width="16" height="48" rx="8" fill={c.shade} />
        <rect x="206" y="122" width="16" height="48" rx="8" fill={c.shade} />

        {/* Corps */}
        <rect x="62" y="82" width="172" height="62" rx="31" fill={c.body} />
        <g clipPath={`url(#body-${uid})`}>
          {coat === "black_tan" && <ellipse cx="222" cy="136" rx="26" ry="18" fill={c.tan} />}
          {c.spots && (
            <g fill={c.spots} opacity="0.85">
              <circle cx="96" cy="100" r="7" />
              <circle cx="128" cy="92" r="5" />
              <circle cx="152" cy="120" r="8" />
              <circle cx="182" cy="98" r="6" />
              <circle cx="118" cy="128" r="4" />
              <circle cx="200" cy="124" r="4.5" />
            </g>
          )}
          {/* Ventre plus clair */}
          <ellipse cx="148" cy="146" rx="80" ry="12" fill={c.shade} opacity="0.35" />
          {has("sweater") && <Sweater />}
        </g>
        {c.longHair && (
          <path
            d="M82 138 q6 14 12 2 q6 14 12 2 q6 14 12 2 q6 14 12 2 q6 14 12 2 q6 14 12 2 q6 14 12 2 q6 14 12 2 q6 14 12 2 L190 136 Z"
            fill={c.body}
          />
        )}

        {/* Pattes de devant */}
        <Leg x={78} c={c} tanFeet={coat === "black_tan"} />
        <Leg x={190} c={c} tanFeet={coat === "black_tan"} />

        {/* Cou */}
        <path d="M196 92 Q212 62 238 58 L262 98 Q236 116 210 120 Z" fill={c.body} />
        {has("collar") && (
          <g>
            <path d="M210 92 Q226 108 244 100" stroke="#ff9db6" strokeWidth="7" strokeLinecap="round" fill="none" />
            <circle cx="229" cy="112" r="6" fill="#f2c14e" stroke="#c9962a" strokeWidth="1.5" />
            <path d="M226 112 l2 2 l4 -4" stroke="#fff6dc" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          </g>
        )}
        {has("duo_scarf") && (
          <g>
            <path d="M206 92 Q226 110 246 98" stroke="#8fd6b3" strokeWidth="11" strokeLinecap="round" fill="none" />
            <path d="M210 98 L202 132 L214 134 L220 102 Z" fill="#8fd6b3" />
            <path d="M205 112 L217 114 M203 122 L215 124" stroke="#ffd6e0" strokeWidth="3" />
            <path d="M213 92 Q226 102 240 96" stroke="#ffd6e0" strokeWidth="3" fill="none" strokeDasharray="5 5" />
          </g>
        )}

        {/* Tête */}
        <motion.g
          style={pivot(226, 96)}
          animate={{ rotate: headRotate }}
          transition={mood === "eating" ? { duration: 0.6, repeat: Infinity } : { type: "spring", stiffness: 120, damping: 12 }}
        >
          <circle cx="248" cy="72" r="31" fill={c.body} />
          <ellipse cx="282" cy="87" rx="27" ry="15" fill={muzzle} />
          {c.spots && <circle cx="236" cy="58" r="5" fill={c.spots} opacity="0.85" />}
          {coat === "black_tan" && <ellipse cx="257" cy="58" rx="4.5" ry="2.8" fill={c.tan} />}

          {/* Truffe */}
          <ellipse cx="307" cy="82" rx="7.5" ry="6" fill={c.nose} />
          <ellipse cx="309" cy="80" rx="2.2" ry="1.4" fill="#fff" opacity="0.5" />

          {/* Bouche */}
          {open ? (
            <g>
              <path d="M286 95 Q296 110 306 94 Z" fill="#8c2f45" />
              <path d="M291 100 Q297 112 303 100 Z" fill="#ff8fa8" />
            </g>
          ) : (
            <path
              d={mood === "sad_supportive" || mood === "hurt" ? "M289 99 Q297 94 304 99" : "M288 95 Q296 101 304 95"}
              stroke="#2a1e1c"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
            />
          )}

          {/* Joue */}
          <ellipse cx="272" cy="88" rx="6.5" ry="3.8" fill="#ff9db6" opacity="0.55" />

          {/* Œil */}
          {eyesClosed ? (
            <path d="M255 72 Q262 64 269 72" stroke="#1c1412" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          ) : (
            <motion.g
              style={pivot(262, 70)}
              animate={reduce ? {} : { scaleY: [1, 1, 0.1, 1, 1] }}
              transition={{ duration: 4, repeat: Infinity, times: [0, 0.9, 0.93, 0.96, 1] }}
            >
              <circle cx="262" cy="70" r={mood === "excited" || mood === "attack" ? 6.5 : 5.8} fill="#1c1412" />
              <circle cx="264.2" cy="67.6" r="2" fill="#fff" />
              <circle cx="260" cy="72.6" r="0.9" fill="#fff" opacity="0.8" />
            </motion.g>
          )}
          {(mood === "sad_supportive" || mood === "hurt") && (
            <path d="M254 58 L268 62" stroke="#1c1412" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          )}

          {has("glasses") && (
            <g>
              <circle cx="262" cy="70" r="11" stroke="#4a3b33" strokeWidth="2.6" fill="#fff" fillOpacity="0.18" />
              <path d="M251 68 L238 64" stroke="#4a3b33" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M256 64 Q260 61 264 62" stroke="#fff" strokeWidth="1.5" fill="none" opacity="0.8" />
            </g>
          )}

          {/* Oreille tombante */}
          <motion.g
            style={pivot(238, 52)}
            animate={
              reduce
                ? { rotate: mood === "sad_supportive" || mood === "hurt" ? 6 : 0 }
                : mood === "excited" || mood === "attack"
                  ? { rotate: [-14, 10, -14] }
                  : mood === "happy" || mood === "petting"
                    ? { rotate: [-5, 5, -5] }
                    : { rotate: mood === "sad_supportive" || mood === "hurt" ? 6 : [-2, 2, -2] }
            }
            transition={{ duration: mood === "excited" || mood === "attack" ? 0.5 : 1.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <path
              d="M240 48 C220 50 211 74 215 106 C217 120 234 121 239 108 C244 90 252 64 240 48 Z"
              fill={c.ear}
            />
            {c.longHair && (
              <path d="M214 100 q2 16 8 6 q4 14 9 4 q5 12 9 -2 L236 104 Z" fill={c.ear} />
            )}
          </motion.g>

          {has("bandana") && (
            <g>
              <path d="M222 58 Q250 38 278 52" stroke="#ff9db6" strokeWidth="10" strokeLinecap="round" fill="none" />
              <path d="M254 44 c-2 -4 -8 -2 -6 2 l6 6 l6 -6 c2 -4 -4 -6 -6 -2 z" fill="#fff" />
              <motion.g
                style={pivot(222, 58)}
                animate={reduce ? {} : { rotate: [0, -12, 0] }}
                transition={{ duration: 0.7, repeat: Infinity }}
              >
                <path d="M222 58 L198 48 L202 60 Z" fill="#ff9db6" />
                <path d="M222 58 L200 68 L208 72 Z" fill="#ffb8c9" />
              </motion.g>
            </g>
          )}
          {has("beret") && (
            <g>
              <ellipse cx="244" cy="44" rx="26" ry="10" fill="#e86f86" transform="rotate(-10 244 44)" />
              <ellipse cx="247" cy="40" rx="20" ry="7" fill="#f08aa0" transform="rotate(-10 247 40)" />
              <rect x="244" y="28" width="4" height="8" rx="2" fill="#c9506a" />
            </g>
          )}
        </motion.g>
      </motion.g>
    </svg>
  );
}

function Leg({ x, c, tanFeet }: { x: number; c: (typeof COATS)[Coat]; tanFeet: boolean }) {
  return (
    <g>
      <rect x={x} y="120" width="17" height="50" rx="8.5" fill={c.body} />
      <ellipse cx={x + 11} cy="168" rx="11" ry="5.5" fill={tanFeet ? c.tan : c.shade} />
    </g>
  );
}

function Sweater() {
  const stripes = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <g>
      <rect x="112" y="78" width="98" height="72" fill="#ffd6e0" />
      {stripes.map((i) => (
        <rect key={i} x={116 + i * 12} y="78" width="5" height="72" fill="#fffdf9" opacity="0.9" />
      ))}
      <rect x="112" y="78" width="7" height="72" fill="#ff9db6" />
      <rect x="203" y="78" width="7" height="72" fill="#ff9db6" />
    </g>
  );
}

function SleepingDog({ coat, className, flip, title }: { coat: Coat; className: string; flip: boolean; title?: string }) {
  const reduce = useReducedMotion();
  const c = COATS[coat];
  return (
    <svg
      viewBox="0 0 330 200"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      role="img"
      aria-label={title ?? "Teckel endormi sous sa couverture"}
    >
      <ellipse cx="165" cy="180" rx="112" ry="9" fill="#4a3b33" opacity="0.12" />
      <motion.g
        style={pivot(165, 175)}
        animate={reduce ? {} : { scaleY: [1, 1.035, 1] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Corps roulé en boule */}
        <ellipse cx="160" cy="138" rx="92" ry="40" fill={c.body} />
        <path d="M80 140 Q60 120 84 108" stroke={c.body} strokeWidth="10" strokeLinecap="round" fill="none" />
        {/* Tête posée sur les pattes */}
        <ellipse cx="236" cy="136" rx="34" ry="24" fill={c.body} />
        <ellipse cx="266" cy="146" rx="22" ry="12" fill={coat === "black_tan" ? c.tan : c.body} />
        <ellipse cx="286" cy="143" rx="6" ry="5" fill={c.nose} />
        <path d="M232 134 Q240 140 248 134" stroke="#1c1412" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <ellipse cx="256" cy="148" rx="6" ry="3.5" fill="#ff9db6" opacity="0.55" />
        <path d="M218 118 C200 122 198 148 210 160 C220 166 230 150 228 132 Z" fill={c.ear} />
        {/* Couverture */}
        <path
          d="M70 150 Q72 96 150 92 Q214 92 222 128 Q226 160 206 172 L86 174 Q66 170 70 150 Z"
          fill="#ffd6e0"
          stroke="#ff9db6"
          strokeWidth="3"
        />
        <g fill="#fffdf9">
          <circle cx="110" cy="128" r="6" />
          <circle cx="150" cy="114" r="5" />
          <circle cx="186" cy="132" r="6" />
          <circle cx="132" cy="154" r="5" />
          <circle cx="176" cy="160" r="4" />
        </g>
        <path d="M86 172 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0" stroke="#ff9db6" strokeWidth="3" fill="none" />
      </motion.g>
      {/* Zzz */}
      {[0, 1, 2].map((i) => (
        <motion.text
          key={i}
          x={262 + i * 14}
          y={96 - i * 18}
          fontSize={14 + i * 4}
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
