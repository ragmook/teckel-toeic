"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { renderRich } from "./ReadingDocument";
import { LETTERS, SKILL_LABELS } from "@/data/toeicQuestions";
import type { AnswerResult } from "@/lib/game";
import { QUESTION_INDEX } from "@/lib/selection";

/** Révision détaillée des réponses, avec le contexte (phrase du blanc, script audio). */
export default function SessionReview({ results }: { results: AnswerResult[] }) {
  const errors = results.filter((r) => !r.correct);
  const [filter, setFilter] = useState<"errors" | "all">(errors.length ? "errors" : "all");
  const list = filter === "errors" ? errors : results;

  return (
    <section className="card p-5" aria-labelledby="review-title">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="review-title" className="font-[family-name:var(--font-display)] text-lg font-bold">
          Révision des réponses
        </h2>
        <div role="radiogroup" aria-label="Filtrer" className="inline-flex rounded-full bg-caramel-soft p-1 text-sm">
          {(
            [
              ["errors", `Erreurs (${errors.length})`],
              ["all", `Tout (${results.length})`],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={filter === v}
              onClick={() => setFilter(v)}
              className={`rounded-full px-3 py-1 font-extrabold ${filter === v ? "bg-white text-caramel-ink shadow-pop-sm" : "text-ink-soft"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {list.length === 0 ? (
        <p className="rounded-2xl bg-meadow-soft p-4 text-sm font-bold text-meadow-ink">Aucune erreur : sans faute ! 🎉</p>
      ) : (
        <ul className="space-y-3">
          {list.map((r) => {
            const hit = QUESTION_INDEX[r.questionId];
            if (!hit) return null;
            const { exercise: ex, question: q } = hit;
            const qi = ex.questions.indexOf(q);
            const spoken = ex.part === 1 || ex.part === 2;
            const blank =
              ex.part === 6
                ? (ex.documents ?? []).flatMap((d) => d.paragraphs ?? []).find((p) => p.includes(`{{${qi + 1}}}`))
                : null;
            return (
              <li key={r.questionId} className={`rounded-2xl border-2 p-4 ${r.correct ? "border-meadow" : "border-rose"}`}>
                <p className="mb-1 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-ink-soft">
                  {r.correct ? (
                    <Check className="h-4 w-4 text-meadow-ink" aria-label="Juste" />
                  ) : (
                    <X className="h-4 w-4 text-rose-ink" aria-label="Faux" />
                  )}
                  Part {ex.part} · {ex.title}
                  {r.bone && <span className="rounded-full bg-caramel px-2 text-caramel-ink">🦴 os</span>}
                </p>
                {spoken && ex.audio && (
                  <p className="text-sm italic text-ink-soft">« {ex.audio.map((l) => l.text).join(" ")} »</p>
                )}
                {ex.part === 1 && ex.scene && <p className="text-sm text-ink-soft">Photo : {ex.scene.description}</p>}
                {q.prompt && ex.part !== 1 && ex.part !== 2 && <p className="font-bold">{q.prompt}</p>}
                {blank && (
                  <p className="text-sm">
                    {renderRich(blank, { exercise: ex, answers: { [q.id]: r.chosen }, currentQuestionId: q.id })}
                  </p>
                )}
                <p className="mt-2 text-sm">
                  {!r.correct && r.chosen !== null && (
                    <span className="mr-2 rounded-lg bg-rose-soft px-2 py-0.5 font-bold text-rose-ink line-through">
                      ({LETTERS[r.chosen]}) {q.choices[r.chosen]}
                    </span>
                  )}
                  <span className="rounded-lg bg-meadow-soft px-2 py-0.5 font-bold text-meadow-ink">
                    ({LETTERS[q.answer]}) {q.choices[q.answer]}
                  </span>
                </p>
                <p className="mt-2 text-[15px] leading-relaxed">{q.explanation}</p>
                <p className="mt-1 text-xs font-bold text-ink-soft">Compétence : {SKILL_LABELS[q.skill]}</p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
