"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Footprints, PencilLine, Target, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useReadyApp } from "./AppProvider";
import DachshundRoom from "./DachshundRoom";
import Garden from "./Garden";
import { Meter, SectionTitle } from "./ui";
import { HOME_GREETINGS, pickStable } from "@/data/dogLines";
import { useToday } from "@/hooks/useLocalStorage";
import { useNow } from "@/hooks/useNow";
import { loadBones } from "@/lib/api";
import { GRADES, friendlyError, gradeIndex, isNapping, nextGradeHint, type BoneRow } from "@/lib/game";
import { TARGET_OPTIONS, validateScore } from "@/lib/levels";
import { getSupabase } from "@/lib/supabase";

export default function HomeScreen() {
  const { profile, dog, userId, inbox, refreshInbox, refresh } = useReadyApp();
  const now = useNow();
  const today = useToday();
  const [bones, setBones] = useState<BoneRow[]>([]);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let alive = true;
    loadBones(userId)
      .then((b) => alive && setBones(b))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [userId]);

  const napping = isNapping(profile, today);
  const greeting = useMemo(() => {
    if (napping)
      return `${dog.name} s'est endormi sous sa couverture en t'attendant. Pas de souci : une bonne réponse et il se réveille 💤`;
    const seed = profile.total_answers + (today ? Number(today.slice(-2)) : 0);
    return pickStable(HOME_GREETINGS(dog.name), seed);
  }, [dog.name, napping, profile.total_answers, today]);

  const g = gradeIndex(profile.xp, profile.est_score);
  const grade = GRADES[g];
  const hint = nextGradeHint(profile.xp, profile.est_score);
  const dueCount = bones.filter((b) => b.mastery_level < 2 && now && Date.parse(b.next_review_at) <= now).length;

  const dismissBarks = async () => {
    const ids = inbox.barks.map((b) => b.id);
    if (!ids.length) return;
    await getSupabase().from("barks").update({ seen_at: new Date().toISOString() }).in("id", ids);
    await refreshInbox();
  };

  return (
    <div className="space-y-5">
      <AnimatePresence>
        {inbox.barks.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="card flex items-center gap-3 bg-terracotta-soft p-4"
            role="status"
          >
            <span className="text-3xl" aria-hidden="true">
              🐕‍🦺
            </span>
            <p className="flex-1 font-bold">
              <span className="font-black">Wouf de rappel !</span>{" "}
              {inbox.barks.map((b) => `@${b.from_username}`).join(", ")}{" "}
              {inbox.barks.length > 1 ? "t'encouragent" : "t'encourage"} à faire ta balade du jour 🐾
            </p>
            <button
              type="button"
              onClick={() => void dismissBarks()}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink-soft"
              aria-label="Fermer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <DachshundRoom greeting={greeting} />

      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-5">
          <section className="grid gap-3 sm:grid-cols-2">
            <Link
              href="/balade/jouer?mode=express"
              className="card group flex flex-col gap-1 bg-gradient-to-br from-caramel-soft to-white p-5 transition hover:-translate-y-0.5"
            >
              <span className="flex items-center gap-2 text-lg font-black">
                <Footprints className="h-5 w-5 text-caramel-ink" aria-hidden="true" /> Balade Express
              </span>
              <span className="text-sm text-ink-soft">10 questions · 5 min · nouvelles questions + os à ronger</span>
              <span className="mt-2 w-fit rounded-full bg-caramel-strong px-4 py-1.5 text-sm font-black">C&apos;est parti !</span>
            </Link>
            <Link
              href={dueCount ? "/balade/jouer?mode=bones" : "/balade"}
              className="card flex flex-col gap-1 bg-gradient-to-br from-meadow-soft to-white p-5 transition hover:-translate-y-0.5"
            >
              <span className="text-lg font-black">🦴 {dueCount ? `${dueCount} os à ronger` : "Entraînement ciblé"}</span>
              <span className="text-sm text-ink-soft">
                {dueCount ? "Tes erreurs d'hier, déterrées par ton teckel." : "Choisis une Part du TOEIC, de 1 à 7."}
              </span>
              <span className="mt-2 w-fit rounded-full bg-meadow-strong px-4 py-1.5 text-sm font-black">
                {dueCount ? "Ronger" : "Choisir"}
              </span>
            </Link>
          </section>
          <Garden bones={bones} now={now} dogName={dog.name} />
        </div>

        <div className="space-y-5">
          <section className="card p-5" aria-labelledby="grade-title">
            <SectionTitle>
              <span id="grade-title">
                {grade.emoji} {grade.label}
              </span>
            </SectionTitle>
            <ol className="mb-3 grid grid-cols-4 gap-1.5" aria-label="Grades">
              {GRADES.map((gr, i) => (
                <li
                  key={gr.id}
                  className={`rounded-2xl px-1 py-2 text-center text-[11px] font-extrabold leading-tight ${
                    i <= g ? "bg-lavender text-lavender-ink" : "bg-cream text-ink-soft"
                  }`}
                  title={gr.rule}
                >
                  <span className="block text-lg" aria-hidden="true">
                    {gr.emoji}
                  </span>
                  {gr.label}
                </li>
              ))}
            </ol>
            <p className="text-sm font-bold">{profile.xp} XP</p>
            {hint && <p className="text-sm text-ink-soft">{hint}</p>}
          </section>

          <section className="card p-5" aria-labelledby="score-title">
            <SectionTitle
              icon={<Target className="h-5 w-5 text-caramel-ink" aria-hidden="true" />}
              aside={
                <button
                  type="button"
                  onClick={() => setEditing((e) => !e)}
                  className="btn bg-lavender-soft px-3 py-1.5 text-sm text-lavender-ink"
                >
                  <PencilLine className="h-4 w-4" aria-hidden="true" /> Modifier
                </button>
              }
            >
              <span id="score-title">Objectif {profile.target_score}</span>
            </SectionTitle>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-black leading-none">~{profile.est_score}</span>
              <span className="pb-1 text-sm font-bold text-ink-soft">niveau estimé / {profile.target_score}</span>
            </div>
            <div className="mt-2">
              <Meter
                value={profile.est_score / profile.target_score}
                label={`Niveau estimé ${profile.est_score} sur un objectif de ${profile.target_score}`}
                tone="caramel"
                height="h-4"
              />
            </div>
            <p className="mt-2 text-xs text-ink-soft">
              {profile.toeic_score
                ? `Dernier TOEIC blanc : ${profile.toeic_score}. `
                : "Mode adaptatif : pas de score de départ. "}
              Le niveau estimé évolue à chaque balade selon la difficulté des questions réussies.
            </p>
            {editing && <ScoreEditor onDone={() => setEditing(false)} refresh={refresh} />}
          </section>

          <section className="card grid grid-cols-3 gap-2 p-4 text-center">
            <Stat label="Réponses" value={String(profile.total_answers)} />
            <Stat
              label="Précision"
              value={profile.total_answers ? `${Math.round((profile.correct_answers / profile.total_answers) * 100)} %` : "—"}
            />
            <Stat label="Meilleur combo" value={`x${profile.stats?.bestCombo ?? 0}`} />
          </section>
        </div>
      </div>
    </div>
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

function ScoreEditor({ onDone, refresh }: { onDone: () => void; refresh: () => Promise<void> }) {
  const { profile } = useReadyApp();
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
    <div className="mt-4 space-y-3 rounded-2xl bg-cream p-3">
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
            className={`rounded-full px-3 py-1 text-sm font-black ${target === t.value ? "bg-caramel-strong" : "bg-white"}`}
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
