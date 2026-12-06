"use client";

import { Eye, EyeOff, Play, Square, VolumeX } from "lucide-react";
import { useState } from "react";
import { RatePicker } from "./RatePicker";
import { useSpeech, type SpokenLine } from "@/hooks/useSpeech";
import { LETTERS } from "@/data/toeicQuestions";
import type { SpeechRate } from "@/lib/prefs";
import type { Accent, Exercise } from "@/lib/types";

const ACCENT_LABEL: Record<Accent, string> = { US: "US", UK: "UK", AU: "AU" };

/** Construit la piste audio d'un exercice (Parts 1 à 4). */
export function buildAudio(ex: Exercise): SpokenLine[] {
  const lines: SpokenLine[] = (ex.audio ?? []).map((l) => ({
    speaker: l.speaker,
    accent: l.accent,
    text: l.text,
    voiceKey: `${l.speaker}-${l.accent}-${l.name ?? ""}`,
  }));
  if (ex.choiceVoice && (ex.part === 1 || ex.part === 2)) {
    const v = ex.choiceVoice;
    ex.questions[0].choices.forEach((c, i) => {
      lines.push({ speaker: v.speaker, accent: v.accent, text: `${LETTERS[i]}. ${c}`, voiceKey: `${v.speaker}-${v.accent}-choices` });
    });
  }
  return lines;
}

function Transcript({
  ex,
  reveal,
  correctIndex,
}: {
  ex: Exercise;
  reveal: boolean;
  correctIndex?: number;
}) {
  const spokenChoices = ex.part === 1 || ex.part === 2;
  return (
    <div className="space-y-2 rounded-2xl bg-cream p-3 text-sm leading-relaxed">
      {(ex.audio ?? []).map((l, i) => (
        <p key={i}>
          <span
            className={`mr-1.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-black ${
              l.speaker === "W" ? "bg-rose text-rose-ink" : "bg-lavender text-lavender-ink"
            }`}
          >
            {l.name ?? (l.speaker === "W" ? "Woman" : "Man")} · {ACCENT_LABEL[l.accent]}
          </span>
          {l.text}
        </p>
      ))}
      {spokenChoices &&
        ex.questions[0].choices.map((c, i) => (
          <p
            key={i}
            className={`rounded-xl px-2 py-1 ${
              reveal && correctIndex === i ? "bg-mint font-bold text-mint-ink" : ""
            }`}
          >
            <span className="mr-1 font-black">({LETTERS[i]})</span>
            {c}
          </p>
        ))}
    </div>
  );
}

export default function ListeningPlayer({
  exercise,
  rate,
  onRateChange,
  singlePlay,
  helpScript,
  revealScript,
}: {
  exercise: Exercise;
  rate: SpeechRate;
  onRateChange: (r: SpeechRate) => void;
  singlePlay: boolean;
  /** Réglage « afficher le script pendant l'écoute ». */
  helpScript: boolean;
  /** true quand toutes les questions de l'exercice ont été répondues. */
  revealScript: boolean;
}) {
  const { supported, status, play, stop } = useSpeech();
  const [plays, setPlays] = useState(0);
  const [scriptOpen, setScriptOpen] = useState(false);
  const playing = status === "playing";
  const locked = singlePlay && plays >= 1 && !playing && !revealScript;
  const showScript = !supported || helpScript || (revealScript && scriptOpen);

  const onPlay = () => {
    if (playing) {
      stop();
      return;
    }
    setPlays((p) => p + 1);
    void play(buildAudio(exercise), rate);
  };

  const singleQ = exercise.questions.length === 1 ? exercise.questions[0] : undefined;

  return (
    <div className="card space-y-4 p-4 sm:p-5">
      {supported ? (
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onPlay}
            disabled={locked}
            className={`btn h-16 w-16 shrink-0 rounded-full p-0 ${playing ? "bg-lavender text-lavender-ink" : "bg-rose-strong text-ink"}`}
            aria-label={playing ? "Arrêter l'audio" : plays ? "Réécouter l'audio" : "Écouter l'audio"}
          >
            {playing ? <Square className="h-6 w-6" aria-hidden="true" /> : <Play className="ml-1 h-7 w-7" aria-hidden="true" />}
          </button>
          <div className="min-w-0 flex-1">
            <p className="font-black">
              {playing ? "Écoute en cours…" : locked ? "Écoute terminée" : plays ? "Réécouter" : "Lance l'audio"}
            </p>
            <div className="mt-1 flex h-6 items-end gap-1" aria-hidden="true">
              {Array.from({ length: 14 }, (_, i) => (
                <span
                  key={i}
                  className={`w-1.5 rounded-full ${playing ? "soundbar bg-rose-strong" : "bg-ink/15"}`}
                  style={{ height: `${30 + ((i * 37) % 70)}%`, animationDelay: `${(i % 5) * 0.12}s` }}
                />
              ))}
            </div>
            {singlePlay && !revealScript && (
              <p className="mt-1 text-xs font-bold text-ink-soft">Mode jour J : une seule écoute.</p>
            )}
          </div>
          <div className="w-full sm:w-auto">
            <RatePicker rate={rate} onChange={onRateChange} compact />
          </div>
        </div>
      ) : (
        <p className="flex items-center gap-2 rounded-2xl bg-rose-soft px-3 py-2 text-sm font-bold text-rose-ink">
          <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
          Ton navigateur ne lit pas l&apos;audio : lis le script ci-dessous à la place.
        </p>
      )}

      {revealScript && supported && !helpScript && (
        <button
          type="button"
          onClick={() => setScriptOpen((o) => !o)}
          className="flex items-center gap-1.5 text-sm font-extrabold text-lavender-ink"
          aria-expanded={scriptOpen}
        >
          {scriptOpen ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
          {scriptOpen ? "Masquer le script" : "Voir le script audio"}
        </button>
      )}
      {showScript && (
        <Transcript ex={exercise} reveal={revealScript} correctIndex={singleQ?.answer} />
      )}
    </div>
  );
}
