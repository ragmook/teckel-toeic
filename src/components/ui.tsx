"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import Dachshund, { type DogMood } from "./Dachshund";
import type { Coat, FurLength, WearableId } from "@/lib/game";

export type Tone = "caramel" | "meadow" | "rose" | "lavender" | "terracotta";

const TRACK: Record<Tone, string> = {
  caramel: "bg-caramel-soft",
  meadow: "bg-meadow-soft",
  rose: "bg-rose-soft",
  lavender: "bg-lavender-soft",
  terracotta: "bg-terracotta-soft",
};
const FILL: Record<Tone, string> = {
  caramel: "bg-caramel-strong",
  meadow: "bg-meadow-strong",
  rose: "bg-rose-strong",
  lavender: "bg-lavender-strong",
  terracotta: "bg-terracotta-strong",
};

/** Jauge : piste claire et remplissage plus foncé de la même teinte. */
export function Meter({
  value,
  label,
  tone = "caramel",
  height = "h-3",
}: {
  value: number;
  label: string;
  tone?: Tone;
  height?: string;
}) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
      className={`w-full overflow-hidden rounded-full ${TRACK[tone]} ${height}`}
    >
      <div className={`h-full rounded-full ${FILL[tone]} transition-[width] duration-700`} style={{ width: `${v * 100}%` }} />
    </div>
  );
}

/** Texte qui s'écrit lettre par lettre (clic = tout afficher). */
function Typewriter({ text }: { text: string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setShown((n) => {
        if (n >= text.length) {
          clearInterval(id);
          return n;
        }
        return n + 2;
      });
    }, 22);
    return () => clearInterval(id);
  }, [text]);
  return (
    <span className="relative grid" onClick={() => setShown(text.length)}>
      {/* La version complète réserve la hauteur dès le départ */}
      <span className="invisible col-start-1 row-start-1" aria-hidden="true">
        {text}
      </span>
      <span className="col-start-1 row-start-1">{text.slice(0, shown)}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
}

/** Le teckel qui parle (à la 2e personne) dans une bulle. */
export function DogBubble({
  coat,
  fur = "short",
  mood,
  message,
  accessories = [],
  size = "w-28",
}: {
  coat: Coat;
  fur?: FurLength;
  mood: DogMood;
  message: string;
  accessories?: WearableId[];
  size?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <div className={`${size} shrink-0`}>
        <Dachshund coat={coat} fur={fur} mood={mood} accessories={accessories} className="w-full" />
      </div>
      <AnimatePresence mode="wait">
        <motion.p
          key={message}
          initial={{ opacity: 0, scale: 0.95, x: -6 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="relative flex-1 rounded-3xl rounded-bl-md bg-caramel-soft px-4 py-3 text-[15px] font-bold leading-snug"
          aria-live="polite"
        >
          <Typewriter text={message} />
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

export function SectionTitle({ icon, children, aside }: { icon?: ReactNode; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-bold">
        {icon}
        {children}
      </h2>
      {aside}
    </div>
  );
}

export function Toast({ message, onDone }: { message: string | null; onDone: () => void }) {
  useEffect(() => {
    if (!message) return;
    const id = setTimeout(onDone, 3200);
    return () => clearTimeout(id);
  }, [message, onDone]);
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed inset-x-0 bottom-24 z-50 mx-auto w-fit max-w-[90vw] rounded-full bg-ink px-5 py-3 text-center text-sm font-bold text-cream shadow-soft"
          role="status"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Kibbles({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 font-black tabular-nums ${className}`}>
      {n} <span aria-label="croquettes">🍪</span>
    </span>
  );
}
