"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { sfx } from "@/lib/sound";

export interface DialogueAction {
  label: string;
  onClick: () => void;
  tone?: "caramel" | "meadow" | "rose" | "lavender";
}

const TONE: Record<NonNullable<DialogueAction["tone"]>, string> = {
  caramel: "bg-caramel-strong",
  meadow: "bg-meadow-strong",
  rose: "bg-rose-strong",
  lavender: "bg-lavender-strong",
};

/** Texte écrit lettre par lettre, avec un petit bip doux par lettre. */
function Typewriter({ text, onDone, skip }: { text: string; onDone: () => void; skip: boolean }) {
  const [shown, setShown] = useState(0);
  const done = useRef(false);
  useEffect(() => {
    if (skip) return;
    let n = 0;
    const id = setInterval(() => {
      n = Math.min(text.length, n + 1);
      if (n % 2 === 0) sfx.blip(text[n - 1] ?? "");
      setShown(n);
      if (n >= text.length) clearInterval(id);
    }, 26);
    return () => clearInterval(id);
  }, [text, skip]);
  const visible = skip ? text.length : shown;
  useEffect(() => {
    if (visible >= text.length && !done.current) {
      done.current = true;
      onDone();
    }
  }, [visible, text.length, onDone]);
  return (
    <span className="relative grid">
      <span className="invisible col-start-1 row-start-1" aria-hidden="true">
        {text}
      </span>
      <span className="col-start-1 row-start-1" aria-hidden="true">
        {text.slice(0, visible)}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );
}

/**
 * Bulle de dialogue façon Animal Crossing, en bas de l'écran :
 * étiquette du nom, effet machine à écrire, flèche pour continuer.
 */
export default function DialogueBox({
  speaker,
  text,
  hasMore = false,
  onNext,
  actions = [],
  portrait,
  className = "",
}: {
  speaker: string;
  text: string;
  hasMore?: boolean;
  onNext?: () => void;
  actions?: DialogueAction[];
  portrait?: ReactNode;
  className?: string;
}) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={text}
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
        className={`pointer-events-auto relative mx-auto w-full max-w-2xl ${className}`}
      >
        <Bubble speaker={speaker} text={text} hasMore={hasMore} onNext={onNext} actions={actions} portrait={portrait} />
      </motion.div>
    </AnimatePresence>
  );
}

function Bubble({
  speaker,
  text,
  hasMore,
  onNext,
  actions,
  portrait,
}: {
  speaker: string;
  text: string;
  hasMore: boolean;
  onNext?: () => void;
  actions: DialogueAction[];
  portrait?: ReactNode;
}) {
  const [typed, setTyped] = useState(false);
  const [skip, setSkip] = useState(false);
  const click = () => {
    if (!typed) setSkip(true);
    else if (onNext) {
      sfx.pop();
      onNext();
    }
  };
  return (
    <div
      role="status"
      aria-live="polite"
      onClick={click}
      className={`dialogue relative flex items-center gap-3 rounded-[2.2rem] px-5 pb-4 pt-5 sm:px-7 ${onNext || !typed ? "cursor-pointer" : ""}`}
    >
      <span className="absolute -top-3.5 left-6 -rotate-3 rounded-full bg-caramel-strong px-4 py-1 font-[family-name:var(--font-display)] text-sm font-bold text-ink shadow-pop-sm">
        {speaker}
      </span>
      {portrait && <span className="w-16 shrink-0 sm:w-20">{portrait}</span>}
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-bold leading-snug sm:text-base">
          <Typewriter key={text} text={text} skip={skip} onDone={() => setTyped(true)} />
        </p>
        {typed && actions.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-2">
            {actions.map((a) => (
              <button
                key={a.label}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  sfx.pop();
                  a.onClick();
                }}
                className={`btn px-4 py-1.5 text-sm text-ink ${TONE[a.tone ?? "caramel"]}`}
              >
                {a.label}
              </button>
            ))}
          </div>
        )}
      </div>
      {typed && hasMore && (
        <motion.span
          className="absolute bottom-2 right-6 text-caramel-strong"
          animate={{ y: [0, 4, 0] }}
          transition={{ duration: 0.8, repeat: Infinity }}
          aria-hidden="true"
        >
          ▼
        </motion.span>
      )}
    </div>
  );
}
