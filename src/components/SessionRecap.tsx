"use client";

import { motion } from "framer-motion";
import { Flame, Home, RotateCcw } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import Dachshund from "./Dachshund";
import SessionReview from "./SessionReview";
import { DogBubble } from "./ui";
import { recapLine } from "@/data/dogLines";
import type { SessionSaveResult } from "@/lib/api";
import type { AccessoryId, AnswerResult, Coat, Rewards } from "@/lib/game";

export default function SessionRecap({
  dog,
  results,
  rewards,
  saved,
  saveError,
  timedOut,
  extra,
  actions,
}: {
  dog: { name: string; coat: Coat; accessories: AccessoryId[] };
  results: AnswerResult[];
  rewards: Rewards | null;
  saved: SessionSaveResult | null;
  saveError?: string | null;
  timedOut: boolean;
  extra?: ReactNode;
  actions?: ReactNode;
}) {
  const correct = results.filter((r) => r.correct).length;
  const rate = results.length ? correct / results.length : 0;

  return (
    <div className="space-y-5">
      <section className="card overflow-hidden">
        <div className="bg-gradient-to-b from-meadow-soft to-cream px-4 pt-6 text-center">
          <p className="text-xs font-black uppercase tracking-wider text-meadow-ink">
            {timedOut ? "Temps écoulé" : "Balade terminée"}
          </p>
          <p className="font-[family-name:var(--font-display)] text-5xl font-bold">
            {correct}
            <span className="text-2xl text-ink-soft"> / {results.length}</span>
          </p>
          <motion.div
            className="mx-auto w-64"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 160, damping: 12 }}
          >
            <Dachshund coat={dog.coat} mood={rate >= 0.7 ? "excited" : rate >= 0.4 ? "happy" : "sad_supportive"} accessories={dog.accessories} className="w-full" />
          </motion.div>
        </div>
        <div className="space-y-4 p-5">
          <DogBubble coat={dog.coat} mood="happy" message={recapLine(dog.name, rate)} size="w-20" />

          {saveError && (
            <p className="rounded-2xl bg-rose-soft px-3 py-2 text-sm font-bold text-rose-ink" role="alert">
              {saveError}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-4">
            <Tile label="Croquettes" value={rewards ? `+${rewards.kibbles} 🍪` : "…"} />
            <Tile label="XP" value={rewards ? `+${rewards.xp}` : "…"} />
            <Tile
              label="Série"
              value={
                saved ? (
                  <span className="inline-flex items-center gap-1">
                    <Flame className="h-5 w-5 text-terracotta-strong" aria-hidden="true" />
                    {saved.streak} j
                  </span>
                ) : (
                  "…"
                )
              }
            />
            <Tile
              label="Os"
              value={saved ? `${saved.crunched ? `${saved.crunched} croqué${saved.crunched > 1 ? "s" : ""}` : ""}${saved.crunched && saved.new_bones ? " · " : ""}${saved.new_bones ? `+${saved.new_bones} enterré${saved.new_bones > 1 ? "s" : ""}` : ""}${!saved.crunched && !saved.new_bones ? "—" : ""}` : "…"}
            />
          </div>

          {rewards && rewards.detail.length > 0 && (
            <ul className="flex flex-wrap gap-2 text-sm">
              {rewards.detail.map((d) => (
                <li key={d.label} className="rounded-full bg-caramel-soft px-3 py-1 font-bold text-caramel-ink">
                  {d.label} : +{d.kibbles} 🍪
                </li>
              ))}
            </ul>
          )}
          {saved?.duo_completed && (
            <p className="rounded-2xl bg-lavender-soft p-3 text-sm font-black text-lavender-ink">
              🧣 Objectif de Promenade en duo atteint ! L&apos;écharpe duo est débloquée pour vos deux teckels (+30 🍪 chacun).
            </p>
          )}
          {extra}
          <div className="flex flex-wrap gap-2">
            {actions}
            <Link href="/" className="btn bg-white text-ink">
              <Home className="h-5 w-5" aria-hidden="true" /> Retour à la maison
            </Link>
            <Link href="/balade" className="btn bg-meadow-strong text-ink">
              <RotateCcw className="h-5 w-5" aria-hidden="true" /> Autre balade
            </Link>
          </div>
        </div>
      </section>
      <SessionReview results={results} />
    </div>
  );
}

function Tile({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-2xl bg-cream px-3 py-2.5">
      <p className="text-xs font-bold text-ink-soft">{label}</p>
      <p className="text-lg font-black">{value}</p>
    </div>
  );
}
