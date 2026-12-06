"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { SectionTitle } from "./ui";
import type { BoneRow } from "@/lib/game";
import { QUESTION_INDEX } from "@/lib/selection";

function dayLabel(iso: string, now: number): string {
  const d = new Date(iso);
  const days = Math.ceil((d.getTime() - now) / 86_400_000);
  if (days <= 1) return "demain";
  return d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric" });
}

/** « Les Os à ronger » : les questions ratées enterrées dans le jardin. */
export default function Garden({ bones, now, dogName }: { bones: BoneRow[]; now: number; dogName: string }) {
  const active = bones.filter((b) => b.mastery_level < 2 && QUESTION_INDEX[b.question_id]);
  const due = active.filter((b) => Date.parse(b.next_review_at) <= now);
  const buried = active.filter((b) => Date.parse(b.next_review_at) > now);
  const crunched = bones.filter((b) => b.mastery_level >= 2).length;
  const shown = [...due.map((b) => ({ b, due: true })), ...buried.map((b) => ({ b, due: false }))].slice(0, 12);

  return (
    <section className="card p-5" aria-labelledby="garden-title">
      <SectionTitle
        aside={
          <span className="rounded-full bg-meadow-soft px-3 py-1 text-xs font-black text-meadow-ink">
            {crunched} os croqué{crunched > 1 ? "s" : ""}
          </span>
        }
      >
        <span id="garden-title">🦴 Les Os à ronger</span>
      </SectionTitle>

      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-meadow-soft to-meadow px-3 pb-4 pt-8">
        <div
          className="absolute inset-x-0 top-0 h-6 opacity-70"
          style={{ backgroundImage: "repeating-linear-gradient(90deg, #8fd6b3 0 6px, transparent 6px 12px)" }}
          aria-hidden="true"
        />
        {shown.length === 0 ? (
          <p className="relative py-4 text-center text-sm font-bold text-meadow-ink">
            Jardin tout propre ! Chaque question ratée sera enterrée ici, et {dogName} la déterrera le lendemain.
          </p>
        ) : (
          <ul className="relative grid grid-cols-4 gap-2 sm:grid-cols-6">
            {shown.map(({ b, due }, i) => {
              const hit = QUESTION_INDEX[b.question_id];
              return (
                <li key={b.id} className="flex flex-col items-center text-center">
                  {due ? (
                    <motion.span
                      className="text-3xl"
                      initial={{ y: 12, opacity: 0 }}
                      animate={{ y: [0, -5, 0], opacity: 1 }}
                      transition={{ y: { duration: 1.4, repeat: Infinity, delay: i * 0.1 }, opacity: { duration: 0.3 } }}
                      aria-hidden="true"
                    >
                      🦴
                    </motion.span>
                  ) : (
                    <span className="flex h-9 w-14 items-end justify-center" aria-hidden="true">
                      <span className="h-5 w-12 rounded-t-full bg-caramel-strong/70" />
                    </span>
                  )}
                  <span className="mt-1 text-[11px] font-extrabold leading-tight text-ink">
                    Part {hit.exercise.part}
                    {b.mastery_level === 1 && " · 1/2"}
                  </span>
                  <span className="text-[10px] font-bold text-ink-soft">{due ? "déterré !" : dayLabel(b.next_review_at, now)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-soft">
          {due.length > 0
            ? `${dogName} a déterré ${due.length} os. Réussis chaque question 2 jours de suite pour le croquer !`
            : buried.length > 0
              ? `${buried.length} os enterré${buried.length > 1 ? "s" : ""} : ${dogName} les ressortira bientôt.`
              : "Rien à ronger pour l'instant."}
        </p>
        {due.length > 0 && (
          <Link href="/balade/jouer?mode=bones" className="btn bg-caramel-strong px-4 py-2 text-sm text-ink">
            Ronger mes os ({due.length})
          </Link>
        )}
      </div>
    </section>
  );
}
