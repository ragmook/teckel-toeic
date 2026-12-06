"use client";

import { BookOpen, Footprints, Headphones, Timer, Volume2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useReadyApp } from "./AppProvider";
import { RatePicker } from "./RatePicker";
import { Meter, SectionTitle } from "./ui";
import { LISTENING_PARTS, PART_INFO, READING_PARTS, TOEIC_EXERCISES } from "@/data/toeicQuestions";
import { useSpeech } from "@/hooks/useSpeech";
import { usePrefs } from "@/lib/prefs";
import type { Part } from "@/lib/types";

const COUNTS = Object.fromEntries(
  ([1, 2, 3, 4, 5, 6, 7] as Part[]).map((p) => [
    p,
    TOEIC_EXERCISES.filter((e) => e.part === p).reduce((n, e) => n + e.questions.length, 0),
  ]),
) as Record<Part, number>;

export default function TrainScreen() {
  const { profile } = useReadyApp();
  const [timed, setTimed] = useState(false);
  const [prefs, setPrefs] = usePrefs();
  const { supported, play } = useSpeech();

  const partCard = (p: Part) => {
    const info = PART_INFO[p];
    const st = profile.stats?.parts?.[String(p)];
    const acc = st && st.t ? st.c / st.t : null;
    return (
      <li key={p}>
        <Link
          href={`/balade/jouer?mode=part&part=${p}${timed ? "&timed=1" : ""}`}
          className="card flex h-full flex-col gap-1 p-4 transition hover:-translate-y-0.5"
        >
          <span className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-ink-soft">Part {p}</span>
            <span className="text-xl" aria-hidden="true">
              {info.emoji}
            </span>
          </span>
          <span className="font-black">{info.name}</span>
          <span className="text-sm text-ink-soft">{info.blurb}</span>
          <span className="mt-auto pt-2 text-xs font-bold text-ink-soft">
            {COUNTS[p]} questions · {acc === null ? "pas encore travaillée" : `${Math.round(acc * 100)} % de réussite`}
          </span>
          {acc !== null && (
            <Meter value={acc} label={`Part ${p} : ${Math.round(acc * 100)} % de réussite`} tone={p <= 4 ? "lavender" : "meadow"} height="h-2" />
          )}
        </Link>
      </li>
    );
  };

  return (
    <div className="space-y-6">
      <section className="grid gap-3 md:grid-cols-2">
        <Link
          href="/balade/jouer?mode=express"
          className="card flex items-center gap-4 bg-gradient-to-br from-caramel-soft to-white p-5 transition hover:-translate-y-0.5"
        >
          <Footprints className="h-10 w-10 shrink-0 text-caramel-ink" aria-hidden="true" />
          <span>
            <span className="block text-lg font-black">Balade Express</span>
            <span className="block text-sm text-ink-soft">
              10 questions en 5 min : un mélange de nouvelles questions à ton niveau et d&apos;os à ronger.
            </span>
          </span>
        </Link>
        <Link
          href="/balade/jouer?mode=bones"
          className="card flex items-center gap-4 bg-gradient-to-br from-meadow-soft to-white p-5 transition hover:-translate-y-0.5"
        >
          <span className="text-4xl" aria-hidden="true">
            🦴
          </span>
          <span>
            <span className="block text-lg font-black">Les Os à ronger</span>
            <span className="block text-sm text-ink-soft">Rejoue les questions ratées que ton teckel a déterrées.</span>
          </span>
        </Link>
      </section>

      <section>
        <SectionTitle
          aside={
            <button
              type="button"
              role="switch"
              aria-checked={timed}
              onClick={() => setTimed((t) => !t)}
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-extrabold ${
                timed ? "bg-terracotta text-terracotta-ink" : "bg-white text-ink-soft"
              }`}
            >
              <Timer className="h-4 w-4" aria-hidden="true" />
              {timed ? "Chronométré" : "Sans chrono"}
            </button>
          }
        >
          Entraînement ciblé
        </SectionTitle>
        <h3 className="mb-2 flex items-center gap-2 text-sm font-black uppercase tracking-wider text-lavender-ink">
          <Headphones className="h-4 w-4" aria-hidden="true" /> Listening
        </h3>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{LISTENING_PARTS.map(partCard)}</ul>
        <h3 className="mb-2 mt-5 flex items-center gap-2 text-sm font-black uppercase tracking-wider text-meadow-ink">
          <BookOpen className="h-4 w-4" aria-hidden="true" /> Reading
        </h3>
        <ul className="grid gap-3 sm:grid-cols-3">{READING_PARTS.map(partCard)}</ul>
      </section>

      <section className="card space-y-3 p-5">
        <SectionTitle icon={<Volume2 className="h-5 w-5 text-lavender-ink" aria-hidden="true" />}>Réglages d&apos;écoute</SectionTitle>
        <div className="flex flex-wrap items-center gap-3">
          <RatePicker rate={prefs.rate} onChange={(rate) => setPrefs((p) => ({ ...p, rate }))} />
          {supported && (
            <button
              type="button"
              onClick={() =>
                void play(
                  [
                    { speaker: "W", accent: "US", text: "Where is the quarterly report?", voiceKey: "test-w" },
                    { speaker: "M", accent: "UK", text: "It's on Mr. Lee's desk.", voiceKey: "test-m" },
                  ],
                  prefs.rate,
                )
              }
              className="btn bg-lavender-soft px-4 py-2 text-sm text-lavender-ink"
            >
              Tester les voix
            </button>
          )}
        </div>
        <Toggle
          checked={prefs.singlePlay}
          onChange={(v) => setPrefs((p) => ({ ...p, singlePlay: v }))}
          label="Mode jour J"
          hint="Une seule écoute par audio, comme au vrai test."
        />
        <Toggle
          checked={prefs.showScript}
          onChange={(v) => setPrefs((p) => ({ ...p, showScript: v }))}
          label="Afficher le script pendant l'écoute"
          hint="Pratique pour débuter, à couper ensuite."
        />
        {!supported && (
          <p className="text-sm font-bold text-rose-ink">
            Ce navigateur ne lit pas l&apos;audio : le script s&apos;affichera à la place.
          </p>
        )}
      </section>
    </div>
  );
}

function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-2xl bg-cream px-3 py-2.5 text-left"
    >
      <span>
        <span className="block text-sm font-extrabold">{label}</span>
        <span className="block text-xs text-ink-soft">{hint}</span>
      </span>
      <span aria-hidden="true" className={`relative h-7 w-12 shrink-0 rounded-full transition ${checked ? "bg-meadow-strong" : "bg-ink/15"}`}>
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-6" : "left-1"}`} />
      </span>
    </button>
  );
}
