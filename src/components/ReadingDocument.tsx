"use client";

import { Fragment, type ReactNode } from "react";
import type { DataTable, DocKind, Exercise, ReadingDoc } from "@/lib/types";

const KIND_LABEL: Record<DocKind, string> = {
  email: "E-mail",
  memo: "Mémo",
  notice: "Avis",
  article: "Article",
  invoice: "Facture",
  chat: "Messagerie",
  letter: "Lettre",
  webpage: "Page web",
  "press-release": "Communiqué de presse",
};

export interface BlankContext {
  exercise: Exercise;
  answers: Record<string, number | null | undefined>;
  currentQuestionId?: string;
}

function Blank({ n, ctx }: { n: number; ctx: BlankContext }) {
  const q = ctx.exercise.questions[n - 1];
  if (!q) return <span>({n})</span>;
  const chosen = ctx.answers[q.id];
  const isCurrent = ctx.currentQuestionId === q.id;
  if (chosen === undefined || chosen === null) {
    return (
      <span
        className={`mx-0.5 inline-flex items-center rounded-lg border-2 border-dashed px-2 py-0.5 text-xs font-black align-middle ${
          isCurrent ? "animate-pulse border-rose-strong bg-rose-soft text-rose-ink" : "border-ink/20 bg-white text-ink-soft"
        }`}
      >
        ({n}) ________
      </span>
    );
  }
  const ok = chosen === q.answer;
  return (
    <span className="mx-0.5 rounded-lg px-1 align-baseline">
      {!ok && <span className="mr-1 rounded bg-rose px-1 text-rose-ink line-through">{q.choices[chosen]}</span>}
      <span className="rounded bg-mint px-1 font-bold text-mint-ink">{q.choices[q.answer]}</span>
      <sup className="ml-0.5 text-[10px] font-black text-ink-soft">({n})</sup>
    </span>
  );
}

function Marker({ n, ctx }: { n: number; ctx?: BlankContext }) {
  // Position d'insertion (Part 7) : on surligne la bonne position une fois la question répondue
  const insertQ = ctx?.exercise.questions.find((q) => q.skill === "insertion-phrase" && q.choices[0] === "[1]");
  const answered = insertQ ? ctx?.answers[insertQ.id] !== undefined && ctx?.answers[insertQ.id] !== null : false;
  const correct = insertQ && answered && insertQ.answer === n - 1;
  return (
    <span
      className={`mx-0.5 inline-block rounded-md px-1.5 text-xs font-black align-middle ${
        correct ? "bg-mint text-mint-ink" : "bg-lavender-soft text-lavender-ink"
      }`}
    >
      — [{n}] —
    </span>
  );
}

export function renderRich(text: string, ctx?: BlankContext): ReactNode {
  const parts = text.split(/(\{\{\d\}\}|\[\[\d\]\])/g);
  return parts.map((part, i) => {
    const blank = part.match(/^\{\{(\d)\}\}$/);
    if (blank) {
      return ctx ? <Blank key={i} n={Number(blank[1])} ctx={ctx} /> : <Fragment key={i}>________</Fragment>;
    }
    const marker = part.match(/^\[\[(\d)\]\]$/);
    if (marker) return <Marker key={i} n={Number(marker[1])} ctx={ctx} />;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function GraphicTable({ table, compact = false }: { table: DataTable; compact?: boolean }) {
  return (
    <div className="overflow-x-auto rounded-2xl border-2 border-ink/10">
      <table className={`w-full border-collapse text-left ${compact ? "text-xs" : "text-sm"}`}>
        {table.caption && (
          <caption className="bg-lavender-soft px-3 py-2 text-left font-black text-lavender-ink">{table.caption}</caption>
        )}
        <thead>
          <tr className="bg-cream">
            {table.headers.map((h) => (
              <th key={h} scope="col" className="px-3 py-2 font-black">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, i) => {
            // Ligne de synthèse (sous-total, remise, total) : cellules intermédiaires vides
            const summary = row.length > 2 && row.slice(1, -1).every((c) => c === "");
            if (summary) {
              const isTotal = row[0] === row[0].toUpperCase();
              return (
                <tr key={i} className={`border-t border-ink/10 ${isTotal ? "bg-peach-soft font-black" : "bg-cream/60"}`}>
                  <td colSpan={row.length - 1} className="px-3 py-2 text-right font-bold">
                    {row[0]}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 font-bold">{row[row.length - 1]}</td>
                </tr>
              );
            }
            return (
              <tr key={i} className="border-t border-ink/10">
                {row.map((cell, j) => (
                  <td key={j} className={`px-3 py-2 ${j > 0 && /^[−$\d]/.test(cell) ? "whitespace-nowrap" : ""}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function DocView({ doc, ctx }: { doc: ReadingDoc; ctx?: BlankContext }) {
  if (doc.kind === "chat" && doc.chat) {
    const first = doc.chat[0]?.author;
    return (
      <div className="space-y-2">
        {doc.chat.map((m, i) => {
          const mine = m.author === first;
          return (
            <div key={i} className={`flex ${mine ? "justify-start" : "justify-end"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                  mine ? "rounded-bl-md bg-lavender-soft" : "rounded-br-md bg-mint-soft"
                }`}
              >
                <p className="text-[11px] font-black text-ink-soft">
                  {m.author} · {m.time}
                </p>
                <p>{m.text}</p>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-3 text-[15px] leading-relaxed">
      {doc.heading && (
        <h3 className={`font-black ${doc.kind === "article" || doc.kind === "press-release" ? "text-xl" : "text-base"}`}>
          {doc.heading}
        </h3>
      )}
      {doc.meta && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 rounded-2xl bg-cream px-3 py-2 text-sm">
          {doc.meta.map((m) => (
            <Fragment key={m.label}>
              <dt className="font-black text-ink-soft">{m.label}:</dt>
              <dd className="min-w-0 break-words">{m.value}</dd>
            </Fragment>
          ))}
        </dl>
      )}
      {doc.table && <GraphicTable table={doc.table} />}
      {doc.paragraphs?.map((p, i) => (
        <p key={i} className="whitespace-pre-line">
          {renderRich(p, ctx)}
        </p>
      ))}
      {doc.footer && <p className="rounded-2xl bg-cream px-3 py-2 text-sm text-ink-soft">{doc.footer}</p>}
    </div>
  );
}

export default function ReadingDocument({ exercise, ctx }: { exercise: Exercise; ctx?: BlankContext }) {
  const docs = exercise.documents ?? [];
  return (
    <div className="space-y-4">
      {docs.map((doc, i) => (
        <article key={i} className="card p-4 sm:p-5">
          <p className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-mint-ink">
            {docs.length > 1 && <span className="rounded-full bg-mint px-2 py-0.5">Document {i + 1}</span>}
            {KIND_LABEL[doc.kind]}
          </p>
          <DocView doc={doc} ctx={ctx} />
        </article>
      ))}
    </div>
  );
}
