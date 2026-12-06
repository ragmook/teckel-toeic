"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { RoomTheme } from "@/lib/game";

/** Objets du décor, dessinés en SVG (style cosy, couleurs pastel). */

const fit = { width: "100%", height: "100%", preserveAspectRatio: "xMidYMax meet" } as const;

export function DeskArt() {
  return (
    <svg viewBox="0 0 200 170" {...fit} aria-hidden="true">
      {/* Halo de la lampe */}
      <ellipse cx="150" cy="70" rx="46" ry="16" fill="#ffe9a8" opacity="0.45" />
      {/* Plateau et pieds */}
      <rect x="8" y="78" width="186" height="14" rx="5" fill="#c98f5e" />
      <rect x="8" y="78" width="186" height="5" rx="2.5" fill="#dcaa78" />
      <rect x="14" y="92" width="62" height="72" rx="5" fill="#b97f50" />
      <rect x="20" y="100" width="50" height="26" rx="4" fill="#c98f5e" />
      <rect x="20" y="132" width="50" height="26" rx="4" fill="#c98f5e" />
      <circle cx="45" cy="113" r="3.5" fill="#f2c14e" />
      <circle cx="45" cy="145" r="3.5" fill="#f2c14e" />
      <rect x="174" y="92" width="12" height="72" rx="4" fill="#b97f50" />
      {/* Pile de livres d'anglais */}
      <rect x="22" y="62" width="58" height="16" rx="3" fill="#b99ce3" />
      <rect x="26" y="47" width="52" height="15" rx="3" fill="#8fd6b3" />
      <rect x="20" y="32" width="56" height="15" rx="3" fill="#ff9db6" />
      <text x="48" y="43" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fff">TOEIC</text>
      <text x="52" y="58" textAnchor="middle" fontSize="7" fontWeight="800" fill="#25704f">ENGLISH</text>
      <rect x="22" y="66" width="58" height="2" fill="#fff" opacity="0.5" />
      {/* Casque audio */}
      <path d="M88 76 Q88 44 112 44 Q136 44 136 76" stroke="#4a3b33" strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="82" y="62" width="14" height="18" rx="6" fill="#e08e76" />
      <rect x="128" y="62" width="14" height="18" rx="6" fill="#e08e76" />
      {/* Lampe */}
      <rect x="156" y="70" width="22" height="8" rx="3" fill="#6a4a9e" />
      <path d="M167 72 L158 40 L176 22" stroke="#6a4a9e" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M166 14 L196 22 L184 42 Z" fill="#b99ce3" />
      <ellipse cx="188" cy="34" rx="5" ry="3" fill="#fff3b0" />
      {/* Tasse et crayon */}
      <rect x="140" y="58" width="14" height="20" rx="3" fill="#fffdf9" stroke="#e8d6c2" strokeWidth="1.5" />
      <path d="M154 63 q7 1 0 9" stroke="#e8d6c2" strokeWidth="2" fill="none" />
      <path d="M144 58 L140 38" stroke="#f2c14e" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function BowlArt({ name, full }: { name: string; full: boolean }) {
  return (
    <svg viewBox="0 0 100 56" {...fit} aria-hidden="true">
      <ellipse cx="50" cy="50" rx="46" ry="5" fill="#4a3b33" opacity="0.12" />
      <ellipse cx="50" cy="18" rx="44" ry="10" fill="#b23a62" />
      <AnimatePresence>
        {full && (
          <motion.g initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 1.8 } }}>
            {[20, 32, 44, 56, 68, 80, 38, 62, 50].map((cx, i) => (
              <circle key={i} cx={cx} cy={i > 5 ? 9 : 14} r="6" fill={i % 2 ? "#c98a4b" : "#b5763a"} />
            ))}
          </motion.g>
        )}
      </AnimatePresence>
      <path d="M6 18 Q10 48 50 48 Q90 48 94 18 Z" fill="#ff9db6" />
      <path d="M12 22 Q16 36 30 40" stroke="#fff" strokeWidth="3" opacity="0.5" fill="none" strokeLinecap="round" />
      <text x="50" y="39" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">
        {name.slice(0, 9).toUpperCase()}
      </text>
    </svg>
  );
}

export function WardrobeArt() {
  return (
    <svg viewBox="0 0 150 230" {...fit} aria-hidden="true">
      <ellipse cx="75" cy="226" rx="70" ry="5" fill="#4a3b33" opacity="0.12" />
      <rect x="10" y="20" width="130" height="186" rx="10" fill="#d9a676" />
      <rect x="4" y="10" width="142" height="18" rx="7" fill="#c98f5e" />
      <path d="M50 4 Q75 -6 100 4 L100 12 L50 12 Z" fill="#c98f5e" />
      {/* Porte gauche fermée */}
      <rect x="18" y="34" width="54" height="162" rx="6" fill="#e6b98a" />
      <rect x="26" y="44" width="38" height="62" rx="5" fill="#dcaa78" />
      <rect x="26" y="118" width="38" height="66" rx="5" fill="#dcaa78" />
      <circle cx="66" cy="114" r="3.5" fill="#f2c14e" />
      {/* Porte droite entrouverte : on voit les vêtements */}
      <rect x="78" y="34" width="54" height="162" rx="6" fill="#5b4636" />
      <path d="M82 42 L128 42" stroke="#a87a55" strokeWidth="3" strokeLinecap="round" />
      <path d="M90 42 L86 90 L100 90 Z" fill="#ff9db6" />
      <path d="M104 42 L100 100 Q108 104 116 100 L112 42 Z" fill="#2f4a7a" />
      <path d="M104 52 L112 52 M102 64 L114 64 M101 76 L115 76 M100 88 L116 88" stroke="#fdf8ef" strokeWidth="3" />
      <path d="M120 42 L118 80 L128 80 Z" fill="#d9443a" />
      <path d="M118 34 L136 40 L136 196 L118 200 Z" fill="#e6b98a" />
      <circle cx="123" cy="114" r="3.5" fill="#f2c14e" />
      {/* Panier dressing */}
      <path d="M22 200 L32 226 L118 226 L128 200 Z" fill="#e0b36f" />
      <path d="M26 206 L124 206 M29 214 L121 214 M31 221 L119 221" stroke="#c89652" strokeWidth="2" />
      <path d="M40 200 Q48 186 60 196 Q70 186 82 198" fill="#8fd6b3" />
      <path d="M86 198 Q96 184 108 198" fill="#f2c14e" />
    </svg>
  );
}

export function ToyBasketArt() {
  return (
    <svg viewBox="0 0 120 60" {...fit} aria-hidden="true">
      <ellipse cx="60" cy="56" rx="54" ry="4" fill="#4a3b33" opacity="0.12" />
      <path d="M8 22 L18 56 L102 56 L112 22 Z" fill="#e0b36f" />
      <path d="M12 30 L108 30 M14 38 L106 38 M16 46 L104 46" stroke="#c89652" strokeWidth="2" />
      <path d="M6 20 L114 20" stroke="#c89652" strokeWidth="6" strokeLinecap="round" />
      <circle cx="96" cy="14" r="8" fill="#b99ce3" />
      <path d="M22 18 Q30 2 40 16" stroke="#ff9db6" strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function BallArt() {
  return (
    <svg viewBox="0 0 20 20" width="100%" height="100%" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="#d6f25c" stroke="#a5c23a" strokeWidth="1" />
      <path d="M2 7 Q10 10 18 7 M2 13 Q10 10 18 13" stroke="#fff" strokeWidth="1.4" fill="none" />
    </svg>
  );
}

export function BrushArt() {
  return (
    <svg viewBox="0 0 60 30" width="100%" height="100%" aria-hidden="true">
      <rect x="2" y="10" width="30" height="12" rx="6" fill="#c98f5e" />
      <rect x="30" y="6" width="26" height="18" rx="6" fill="#ff9db6" />
      {[34, 39, 44, 49, 54].map((x) => (
        <path key={x} d={`M${x} 24 L${x} 29`} stroke="#fffdf9" strokeWidth="2" strokeLinecap="round" />
      ))}
    </svg>
  );
}

export function BoneMoundArt({ buried, due }: { buried: number; due: number }) {
  const reduce = useReducedMotion();
  const visible = Math.min(4, Math.max(buried, 1));
  return (
    <svg viewBox="0 0 160 80" {...fit} aria-hidden="true">
      <ellipse cx="80" cy="74" rx="74" ry="6" fill="#4a3b33" opacity="0.12" />
      <path d="M8 74 Q30 30 80 28 Q130 30 152 74 Z" fill="#a8744a" />
      <path d="M22 70 Q40 42 80 40 Q118 42 136 70" fill="#bd8758" />
      {[18, 48, 102, 132].map((x, i) => (
        <circle key={x} cx={x} cy={64 - (i % 2) * 6} r="2.5" fill="#8c5c38" />
      ))}
      {buried > 0 &&
        Array.from({ length: visible }).map((_, i) => {
          const x = 46 + i * 22;
          const sticking = i < due;
          return (
            <motion.g
              key={i}
              animate={sticking && !reduce ? { rotate: [-6, 6, -6] } : {}}
              transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.2 }}
              style={{ originX: `${x}px`, originY: "40px", transformBox: "view-box" }}
            >
              <g transform={`translate(${x} ${sticking ? 22 : 34}) rotate(${-30 + i * 18})`}>
                <rect x="-3" y="-12" width="6" height="22" rx="3" fill="#fffdf9" />
                <circle cx="-3.5" cy="-12" r="4" fill="#fffdf9" />
                <circle cx="3.5" cy="-12" r="4" fill="#fffdf9" />
              </g>
            </motion.g>
          );
        })}
      {/* Pelle et pousses */}
      <path d="M142 70 L130 30" stroke="#c98f5e" strokeWidth="4" strokeLinecap="round" />
      <path d="M126 22 L136 26 L132 36 L124 32 Z" fill="#9aa8b5" />
      <path d="M20 72 Q18 60 24 54 M24 72 Q28 62 34 60" stroke="#6fbf8f" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function GateArt({ flag }: { flag: number }) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 170 160" {...fit} aria-hidden="true">
      <ellipse cx="85" cy="156" rx="80" ry="4" fill="#4a3b33" opacity="0.12" />
      {/* Arche */}
      <path d="M20 152 L20 50 Q85 0 150 50 L150 152" stroke="#c98f5e" strokeWidth="10" fill="none" />
      <path d="M22 48 Q85 4 148 48" stroke="#8fd6b3" strokeWidth="5" fill="none" strokeDasharray="2 9" strokeLinecap="round" />
      <rect x="48" y="24" width="74" height="22" rx="6" fill="#fffdf9" stroke="#c98f5e" strokeWidth="2.5" />
      <text x="85" y="40" textAnchor="middle" fontSize="12" fontWeight="900" fill="#8a4b1f">PARC 🐾</text>
      {/* Portillon */}
      {[34, 50, 66, 82, 98, 114, 130].map((x) => (
        <path key={x} d={`M${x} 152 L${x} 84 L${x + 6} 76 L${x + 12} 84 L${x + 12} 152 Z`} fill="#f6e2c8" stroke="#d6b48c" strokeWidth="1.5" />
      ))}
      <rect x="30" y="98" width="116" height="8" rx="3" fill="#e6c79f" />
      <rect x="30" y="132" width="116" height="8" rx="3" fill="#e6c79f" />
      {/* Boîte aux lettres */}
      <rect x="150" y="96" width="6" height="56" fill="#a87a55" />
      <path d="M136 82 Q136 70 148 70 L164 70 Q170 70 170 82 L170 98 L136 98 Z" fill="#e08e76" />
      <rect x="140" y="84" width="22" height="4" rx="2" fill="#9e3f27" />
      <motion.g
        animate={flag > 0 ? (reduce ? { rotate: 0 } : { rotate: [0, -8, 0] }) : { rotate: 90 }}
        transition={flag > 0 ? { duration: 1.2, repeat: Infinity } : { duration: 0.3 }}
        style={{ originX: "168px", originY: "86px", transformBox: "view-box" }}
      >
        <rect x="166" y="60" width="3.5" height="28" fill="#4a3b33" />
        <rect x="166" y="60" width="14" height="10" fill="#ff5c7a" />
      </motion.g>
    </svg>
  );
}

export function KennelArt() {
  return (
    <svg viewBox="0 0 120 110" {...fit} aria-hidden="true">
      <ellipse cx="60" cy="107" rx="56" ry="4" fill="#4a3b33" opacity="0.12" />
      <path d="M8 50 L60 8 L112 50 Z" fill="#e08e76" />
      <rect x="16" y="46" width="88" height="60" rx="6" fill="#f6cdbf" />
      <path d="M42 106 V78 a18 18 0 0 1 36 0 V106 Z" fill="#4a3b33" />
      <path d="M46 106 q14 -10 28 0" fill="#ffd6e0" />
      <path d="M18 52 q10 10 21 0 q10 10 21 0 q10 10 21 0 q10 10 21 0" stroke="#ff9db6" strokeWidth="4" fill="none" />
      <circle cx="60" cy="32" r="6" fill="#fff6dc" />
    </svg>
  );
}

export function PlantArt() {
  return (
    <svg viewBox="0 0 60 90" {...fit} aria-hidden="true">
      <path d="M30 56 Q10 40 14 18 Q26 28 30 50 Q32 24 46 10 Q50 34 32 56" fill="#6fbf8f" />
      <path d="M30 56 Q20 30 30 6 Q40 30 30 56" fill="#8fd6b3" />
      <path d="M14 56 L18 88 L42 88 L46 56 Z" fill="#e08e76" />
      <rect x="12" y="54" width="36" height="8" rx="3" fill="#c96f57" />
    </svg>
  );
}

export function FrameArt() {
  return (
    <svg viewBox="0 0 80 64" {...fit} aria-hidden="true">
      <rect x="2" y="2" width="76" height="60" rx="6" fill="#c98f5e" />
      <rect x="9" y="9" width="62" height="46" rx="3" fill="#fff6dc" />
      <path d="M14 46 Q24 34 34 44 Q44 30 56 40 L66 46 L66 50 L14 50 Z" fill="#8fd6b3" />
      <circle cx="56" cy="20" r="6" fill="#f2c14e" />
      <text x="40" y="30" textAnchor="middle" fontSize="9" fontWeight="900" fill="#8a4b1f">Home</text>
    </svg>
  );
}

/** Vue par la fenêtre, selon le décor choisi. */
export function WindowArt({ theme, night }: { theme: RoomTheme; night: boolean }) {
  const sky = night ? ["#3b3f7a", "#6b6fae"] : theme === "annecy" ? ["#9fd3f0", "#dff1fb"] : ["#bfe3ff", "#eaf6ff"];
  return (
    <svg viewBox="0 0 160 150" {...fit} aria-hidden="true">
      <defs>
        <linearGradient id={`sky-${theme}-${night}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
      </defs>
      <rect x="14" y="10" width="132" height="112" rx="10" fill={`url(#sky-${theme}-${night})`} />
      {night ? (
        <>
          <circle cx="112" cy="36" r="11" fill="#fff6dc" />
          <circle cx="117" cy="32" r="10" fill={sky[0]} />
          {[30, 52, 78, 94].map((x, i) => (
            <circle key={x} cx={x} cy={26 + (i % 2) * 14} r="1.6" fill="#fff" />
          ))}
        </>
      ) : (
        <>
          <circle cx="116" cy="34" r="10" fill="#ffe38a" />
          <ellipse cx="48" cy="34" rx="16" ry="7" fill="#fff" opacity="0.9" />
          <ellipse cx="60" cy="30" rx="10" ry="6" fill="#fff" opacity="0.9" />
        </>
      )}
      {theme === "annecy" ? (
        <>
          <path d="M14 92 L46 52 L64 72 L88 44 L120 80 L146 62 L146 100 L14 100 Z" fill="#8aa6c8" />
          <path d="M40 60 L46 52 L52 60 Z M84 50 L88 44 L92 50 Z" fill="#fff" />
          <rect x="14" y="96" width="132" height="26" fill="#4fb3d9" />
          <path d="M24 106 h20 M70 112 h26 M110 104 h18" stroke="#c6ecfa" strokeWidth="2" strokeLinecap="round" />
        </>
      ) : theme === "garden" ? (
        <>
          <rect x="14" y="92" width="132" height="30" fill="#a5dc8f" />
          {[26, 44, 62, 80, 98, 116, 134].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 112 L${x} 98`} stroke="#4f9e6d" strokeWidth="2" />
              <ellipse cx={x} cy="96" rx="4" ry="5" fill={["#ff9db6", "#f2c14e", "#b99ce3"][i % 3]} />
            </g>
          ))}
        </>
      ) : (
        <>
          <path d="M14 96 Q50 70 86 90 Q116 72 146 88 L146 122 L14 122 Z" fill={theme === "park" ? "#8fd07a" : "#9fd4ad"} />
          <circle cx="40" cy="82" r="12" fill="#6fbf8f" />
          <rect x="38" y="88" width="4" height="12" fill="#a87a55" />
          <circle cx="124" cy="80" r="10" fill="#6fbf8f" />
        </>
      )}
      {/* Cadre et croisillons */}
      <rect x="14" y="10" width="132" height="112" rx="10" fill="none" stroke="#fffdf9" strokeWidth="8" />
      <path d="M80 10 V122 M14 66 H146" stroke="#fffdf9" strokeWidth="6" />
      <rect x="6" y="118" width="148" height="10" rx="4" fill="#f6e2c8" />
      {/* Rideaux */}
      <path d="M4 4 Q20 60 8 130 L0 130 L0 4 Z" fill="#ffd6e0" />
      <path d="M156 4 Q140 60 152 130 L160 130 L160 4 Z" fill="#ffd6e0" />
      <rect x="0" y="0" width="160" height="7" rx="3" fill="#c98f5e" />
    </svg>
  );
}

export function TreeArt() {
  return (
    <svg viewBox="0 0 100 140" {...fit} aria-hidden="true">
      <ellipse cx="50" cy="136" rx="34" ry="4" fill="#4a3b33" opacity="0.12" />
      <rect x="42" y="80" width="16" height="56" rx="6" fill="#a87a55" />
      <circle cx="50" cy="52" r="38" fill="#6fbf8f" />
      <circle cx="28" cy="66" r="22" fill="#7fcb9b" />
      <circle cx="72" cy="66" r="22" fill="#7fcb9b" />
      <circle cx="40" cy="40" r="6" fill="#ff9db6" />
      <circle cx="64" cy="48" r="5" fill="#ff9db6" />
    </svg>
  );
}

export function FlowersArt() {
  return (
    <svg viewBox="0 0 90 40" {...fit} aria-hidden="true">
      {[10, 26, 42, 58, 74].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 40 L${x} ${18 + (i % 2) * 6}`} stroke="#4f9e6d" strokeWidth="2.5" />
          <circle cx={x} cy={16 + (i % 2) * 6} r="6" fill={["#ff9db6", "#f2c14e", "#b99ce3", "#ffb48a", "#ff9db6"][i]} />
          <circle cx={x} cy={16 + (i % 2) * 6} r="2.2" fill="#fffdf9" />
        </g>
      ))}
    </svg>
  );
}
