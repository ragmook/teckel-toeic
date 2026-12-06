"use client";

import { Headphones, PencilLine, Timer } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useReadyApp } from "./AppProvider";
import { RatePicker } from "./RatePicker";
import { Meter } from "./ui";
import { LISTENING_PARTS, PART_INFO, READING_PARTS, TOEIC_EXERCISES } from "@/data/toeicQuestions";
import { useSpeech } from "@/hooks/useSpeech";
import { useNow } from "@/hooks/useNow";
import { loadBones } from "@/lib/api";
import { GRADES, friendlyError, gradeIndex, nextGradeHint, type BoneRow } from "@/lib/game";
import { TARGET_OPTIONS, validateScore } from "@/lib/levels";
import { usePrefs } from "@/lib/prefs";
import { sfx } from "@/lib/sound";
import { getSupabase } from "@/lib/supabase";
import type { Part } from "@/lib/types";

const COUNTS = Object.fromEntries(
  ([1, 2, 3, 4, 5, 6, 7] as Part[]).map((p) => [p, TOEIC_EXERCISES.filter((e) => e.part === p).reduce((n, e) => n + e.questions.length, 0)]),
) as Record<Part, number>;

const TAB_COLOR: Record<Part, string> = {
  1: "#b99ce3",
  2: "#c7b0ea",
  3: "#d4c2ef",
  4: "#e2d4f0",
  5: "#8fd6b3",
  6: "#a9e0c4",
  7: "#c3ead5",
};

/** Le bureau d'étude : post-it des balades, classeur des Parts, carnet de bord. */
export default function TrainScreen() {
  const { profile, userId } = useReadyApp();
  const [timed, setTimed] = useState(false);
  const [part, setPart] = useState<Part>(5);
  const [bones, setBones] = useState<BoneRow[]>([]);
  const now = useNow();

  useEffect(() => {
    let alive = true;
    loadBones(userId)
      .then((b) => alive && setBones(b))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [userId]);
  const due = bones.filter((b) => b.mastery_level < 2 && now && Date.parse(b.next_review_at) <= now).length;

  const info = PART_INFO[part];
  const st = profile.stats?.parts?.[String(part)];
  const acc = st && st.t ? st.c / st.t : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
      <div className="space-y-6">
        {/* Post-it des balades */}
        <section className="grid gap-4 sm:grid-cols-2" aria-label="Balades">
          <Link href="/balade/jouer?mode=express" onClick={() => sfx.open()} className="postit -rotate-1 bg-[#fff3b0]">
            <span className="block font-[family-name:var(--font-display)] text-xl font-bold">🐾 Balade Express</span>
            <span className="mt-1 block text-sm font-bold text-ink-soft">10 questions · 5 min · nouveautés à ton niveau + os à ronger.</span>
            <span className="mt-3 inline-block rounded-full bg-caramel-strong px-4 py-1.5 text-sm font-black">C&apos;est parti !</span>
          </Link>
          <Link href="/balade/jouer?mode=bones" onClick={() => sfx.open()} className="postit rotate-1 bg-[#ffd6e0]">
            <span className="block font-[family-name:var(--font-display)] text-xl font-bold">🦴 Les Os à ronger</span>
            <span className="mt-1 block text-sm font-bold text-ink-soft">
              {due ? `${due} question${due > 1 ? "s" : ""} déterrée${due > 1 ? "s" : ""} aujourd'hui.` : "Tes erreurs reviennent le lendemain, jusqu'à 2 réussites d'affilée."}
            </span>
            <span className="mt-3 inline-block rounded-full bg-rose-strong px-4 py-1.5 text-sm font-black">Ronger</span>
          </Link>
        </section>

        {/* Classeur à onglets */}
        <section aria-label="Entraînement ciblé par Part">
          <div className="flex items-end gap-1 overflow-x-auto pl-3 [scrollbar-width:none]" role="tablist">
            {[...LISTENING_PARTS, ...READING_PARTS].map((p) => (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={part === p}
                onClick={() => {
                  setPart(p);
                  sfx.pop();
                }}
                className={`shrink-0 rounded-t-xl px-3 font-black transition-all ${part === p ? "pb-3 pt-2.5" : "pb-1.5 pt-1.5 opacity-85 hover:pb-2.5"}`}
                style={{ background: TAB_COLOR[p] }}
              >
                Part {p}
              </button>
            ))}
          </div>
          <div className="binder relative p-5 sm:p-6" style={{ borderTopColor: TAB_COLOR[part] }}>
            <p className="text-xs font-black uppercase tracking-wider text-ink-soft">
              {part <= 4 ? "🎧 Listening" : "📖 Reading"} · Part {part}
            </p>
            <h2 className="mt-1 text-2xl font-bold">
              {info.emoji} {info.name}
            </h2>
            <p className="mt-1 text-ink-soft">{info.blurb}</p>
            <p className="mt-3 text-sm font-bold text-ink-soft">
              {COUNTS[part]} questions · {acc === null ? "pas encore travaillée" : `${Math.round(acc * 100)} % de réussite`}
            </p>
            {acc !== null && (
              <div className="mt-1 max-w-xs">
                <Meter value={acc} label={`Part ${part} : ${Math.round(acc * 100)} % de réussite`} tone={part <= 4 ? "lavender" : "meadow"} height="h-2" />
              </div>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link href={`/balade/jouer?mode=part&part=${part}${timed ? "&timed=1" : ""}`} onClick={() => sfx.open()} className="btn bg-caramel-strong text-ink">
                S&apos;entraîner sur la Part {part}
              </Link>
              <button
                type="button"
                role="switch"
                aria-checked={timed}
                onClick={() => setTimed((t) => !t)}
                className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm font-extrabold ${timed ? "bg-terracotta text-terracotta-ink" : "bg-white text-ink-soft"}`}
              >
                <Timer className="h-4 w-4" aria-hidden="true" />
                {timed ? "Chronométré" : "Sans chrono"}
              </button>
            </div>
          </div>
        </section>

        <ListeningSettings />
      </div>

      <Logbook />
    </div>
  );
}

/** Carnet de bord : grade, niveau estimé, objectif. */
function Logbook() {
  const { profile } = useReadyApp();
  const [editing, setEditing] = useState(false);
  const g = gradeIndex(profile.xp, profile.est_score);
  const hint = nextGradeHint(profile.xp, profile.est_score);
  return (
    <aside className="notebook space-y-4 p-5 pl-10 sm:p-6 sm:pl-12" id="carnet">
      <h2 className="text-2xl font-bold">📓 Carnet de bord</h2>
      <ol className="space-y-1.5" aria-label="Grades">
        {GRADES.map((gr, i) => (
          <li key={gr.id} className={`flex items-center gap-2 font-extrabold ${i <= g ? "" : "text-ink-soft opacity-60"}`}>
            <span className="text-xl" aria-hidden="true">
              {gr.emoji}
            </span>
            {gr.label}
            <span className="text-xs font-bold text-ink-soft">({gr.rule})</span>
            {i === g && <span className="ml-auto rounded-full bg-lavender px-2 py-0.5 text-xs font-black text-lavender-ink">toi</span>}
          </li>
        ))}
      </ol>
      <p className="text-sm font-bold">
        {profile.xp} XP{hint ? ` · ${hint}` : " · grade maximal atteint 🏆"}
      </p>
      <div>
        <div className="flex items-end gap-2">
          <span className="text-4xl font-black leading-none">~{profile.est_score}</span>
          <span className="pb-1 text-sm font-bold text-ink-soft">niveau estimé / objectif {profile.target_score}</span>
        </div>
        <div className="mt-2">
          <Meter value={profile.est_score / profile.target_score} label={`Niveau estimé ${profile.est_score} sur ${profile.target_score}`} tone="caramel" height="h-3" />
        </div>
        <p className="mt-2 text-xs text-ink-soft">
          {profile.toeic_score ? `Dernier TOEIC blanc : ${profile.toeic_score}. ` : "Mode adaptatif : pas de score de départ. "}
          Le niveau estimé évolue à chaque balade selon la difficulté des questions réussies.
        </p>
        <button type="button" onClick={() => setEditing((e) => !e)} className="btn mt-3 bg-lavender-soft px-3 py-1.5 text-sm text-lavender-ink">
          <PencilLine className="h-4 w-4" aria-hidden="true" /> Modifier mon score / objectif
        </button>
        {editing && <ScoreEditor onDone={() => setEditing(false)} />}
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        <Stat label="Réponses" value={String(profile.total_answers)} />
        <Stat label="Précision" value={profile.total_answers ? `${Math.round((profile.correct_answers / profile.total_answers) * 100)} %` : "—"} />
        <Stat label="Meilleur combo" value={`x${profile.stats?.bestCombo ?? 0}`} />
      </div>
    </aside>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xl font-black">{value}</p>
      <p className="text-xs font-bold text-ink-soft">{label}</p>
    </div>
  );
}

function ScoreEditor({ onDone }: { onDone: () => void }) {
  const { profile, refresh } = useReadyApp();
  const [score, setScore] = useState(profile.toeic_score ? String(profile.toeic_score) : "");
  const [target, setTarget] = useState(profile.target_score);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const value = score ? Number(score) : null;
    if (value !== null) {
      const err = validateScore(value, 990, 10);
      if (err) return setError(err);
    }
    setBusy(true);
    const { error: e } = await getSupabase().rpc("update_scores", { p_toeic_score: value, p_target: target });
    setBusy(false);
    if (e) return setError(friendlyError(e));
    await refresh();
    onDone();
  };

  return (
    <div className="mt-3 space-y-3 rounded-2xl bg-white/70 p-3">
      <label className="block">
        <span className="mb-1 block text-sm font-extrabold">Nouveau score de TOEIC blanc (facultatif)</span>
        <input
          inputMode="numeric"
          value={score}
          onChange={(e) => setScore(e.target.value.replace(/\D/g, "").slice(0, 3))}
          placeholder="Laisse vide pour rester en mode adaptatif"
          className="field"
        />
      </label>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Objectif">
        {TARGET_OPTIONS.map((t) => (
          <button
            key={t.value}
            type="button"
            role="radio"
            aria-checked={target === t.value}
            onClick={() => setTarget(t.value)}
            className={`rounded-full px-3 py-1 text-sm font-black ${target === t.value ? "bg-caramel-strong" : "bg-cream"}`}
          >
            {t.value}
          </button>
        ))}
      </div>
      {error && <p className="text-sm font-bold text-rose-ink">{error}</p>}
      <button type="button" onClick={() => void save()} disabled={busy} className="btn w-full bg-caramel-strong text-ink">
        Enregistrer
      </button>
    </div>
  );
}

/** Le casque audio posé sur le bureau : réglages d'écoute. */
function ListeningSettings() {
  const [prefs, setPrefs] = usePrefs();
  const { supported, play } = useSpeech();
  return (
    <section className="card space-y-3 p-5">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <Headphones className="h-5 w-5 text-lavender-ink" aria-hidden="true" /> Le casque audio
      </h2>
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
            Tester les voix US / UK
          </button>
        )}
      </div>
      <Toggle checked={prefs.singlePlay} onChange={(v) => setPrefs((p) => ({ ...p, singlePlay: v }))} label="Mode jour J" hint="Une seule écoute par audio, comme au vrai test." />
      <Toggle
        checked={prefs.showScript}
        onChange={(v) => setPrefs((p) => ({ ...p, showScript: v }))}
        label="Afficher le script pendant l'écoute"
        hint="Pratique pour débuter, à couper ensuite."
      />
      {!supported && <p className="text-sm font-bold text-rose-ink">Ce navigateur ne lit pas l&apos;audio : le script s&apos;affichera à la place.</p>}
    </section>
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
