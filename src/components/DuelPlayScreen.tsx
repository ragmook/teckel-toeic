"use client";

import { Swords } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useReadyApp } from "./AppProvider";
import Dachshund from "./Dachshund";
import QuizRunner, { type QuizOutcome } from "./QuizRunner";
import SessionRecap from "./SessionRecap";
import { saveSession, type SessionSaveResult } from "@/lib/api";
import { battleTotals, formatMs, isExpired, loadBattle } from "@/lib/battles";
import { friendlyError, type BattleRow, type Rewards } from "@/lib/game";
import { battlePlan, pickBattleQuestions, type SessionPlan } from "@/lib/selection";
import { loadProfiles } from "@/lib/social";
import { getSupabase } from "@/lib/supabase";

type Phase =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "intro"; plan: SessionPlan; battle: BattleRow | null }
  | { kind: "playing"; plan: SessionPlan; battle: BattleRow | null }
  | {
      kind: "recap";
      outcome: QuizOutcome;
      battle: BattleRow | null;
      totals: { score: number; correct: number; time: number };
      rewards: Rewards | null;
      saved: SessionSaveResult | null;
      error: string | null;
    };

/** Défi asynchrone : on crée le défi (?ami=) ou on relève celui d'un ami (?id=). */
export default function DuelPlayScreen() {
  const params = useSearchParams();
  const router = useRouter();
  const { userId, profile, dog, refresh, refreshInbox } = useReadyApp();
  const battleId = params.get("id");
  const friendId = params.get("ami");
  const [phase, setPhase] = useState<Phase>({ kind: "loading" });
  const [rival, setRival] = useState<{ username: string; dogName: string } | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      if (battleId) {
        const b = await loadBattle(battleId);
        if (!alive) return;
        if (!b || b.opponent_id !== userId || b.mode !== "async")
          return setPhase({ kind: "error", message: "Ce défi est introuvable." });
        if (b.status === "finished" || b.opponent_score !== null)
          return setPhase({ kind: "error", message: "Tu as déjà relevé ce défi." });
        if (isExpired(b, Date.now())) return setPhase({ kind: "error", message: "Ce défi a expiré (24 h)." });
        const people = await loadProfiles([b.challenger_id]);
        if (!alive) return;
        const p = people[b.challenger_id];
        setRival({ username: p?.profile.username ?? "un ami", dogName: p?.dog?.name ?? "son teckel" });
        setPhase({ kind: "intro", plan: battlePlan(b.question_ids), battle: b });
      } else if (friendId) {
        const people = await loadProfiles([friendId]);
        if (!alive) return;
        const p = people[friendId];
        if (!p) return setPhase({ kind: "error", message: "Ami introuvable." });
        setRival({ username: p.profile.username, dogName: p.dog?.name ?? "son teckel" });
        setPhase({ kind: "intro", plan: battlePlan(pickBattleQuestions(profile.est_score)), battle: null });
      } else {
        setPhase({ kind: "error", message: "Choisis un adversaire depuis l'onglet Duels." });
      }
    })().catch(() => alive && setPhase({ kind: "error", message: "Impossible de charger le duel." }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onFinish = useCallback(
    async (outcome: QuizOutcome, plan: SessionPlan, battle: BattleRow | null) => {
      const totals = battleTotals(outcome.results);
      setPhase({ kind: "recap", outcome, battle, totals, rewards: null, saved: null, error: null });
      window.scrollTo({ top: 0 });
      try {
        let finalBattle = battle;
        if (battle) {
          const { data, error } = await getSupabase().rpc("submit_battle_result", {
            p_battle: battle.id,
            p_score: totals.score,
            p_correct: totals.correct,
            p_time_ms: Math.min(totals.time, 3_600_000),
          });
          if (error) throw error;
          finalBattle = data as BattleRow;
        } else if (friendId) {
          const { data, error } = await getSupabase().rpc("create_async_battle", {
            p_opponent: friendId,
            p_question_ids: plan.items.map((it) => it.questions[0].id),
            p_score: totals.score,
            p_correct: totals.correct,
            p_time_ms: Math.min(totals.time, 3_600_000),
          });
          if (error) throw error;
          finalBattle = await loadBattle(data as string);
        }
        const { saved, rewards } = await saveSession(profile, outcome.results, outcome.maxCombo, outcome.completed);
        setPhase({ kind: "recap", outcome, battle: finalBattle, totals, rewards, saved, error: null });
        void refresh();
        void refreshInbox();
      } catch (e) {
        setPhase({ kind: "recap", outcome, battle, totals, rewards: null, saved: null, error: `Enregistrement impossible : ${friendlyError(e)}` });
      }
    },
    [friendId, profile, refresh, refreshInbox],
  );

  const dogInfo = { name: dog.name, coat: dog.coat_type, accessories: dog.equipped_accessories };

  if (phase.kind === "loading") return <p className="py-10 text-center font-bold text-ink-soft">Préparation du ring…</p>;
  if (phase.kind === "error")
    return (
      <div className="card mx-auto max-w-lg p-6 text-center">
        <p className="text-lg font-black">{phase.message}</p>
        <Link href="/duels" className="btn mt-4 bg-caramel-strong text-ink">
          Retour aux duels
        </Link>
      </div>
    );
  if (phase.kind === "intro")
    return (
      <div className="card mx-auto max-w-xl space-y-4 p-6 text-center">
        <Swords className="mx-auto h-10 w-10 text-terracotta-ink" aria-hidden="true" />
        <h1 className="text-2xl font-black">
          {phase.battle ? `Défi de @${rival?.username}` : `Défi contre @${rival?.username}`}
        </h1>
        {phase.battle ? (
          <p className="text-ink-soft">
            {rival?.dogName} a marqué <strong>{phase.battle.challenger_score} points</strong> ({phase.battle.challenger_correct}/
            {phase.battle.question_ids.length} en {formatMs(phase.battle.challenger_time_ms)}). Mêmes 10 questions pour toi : fais mieux !
          </p>
        ) : (
          <p className="text-ink-soft">
            10 questions (photos, questions-réponses, phrases à trous), 5 minutes. Ton score sera envoyé à @{rival?.username}, qui aura
            24 h pour jouer exactement les mêmes questions.
          </p>
        )}
        <div className="mx-auto w-56">
          <Dachshund coat={dog.coat_type} mood="attack" accessories={dog.equipped_accessories.filter((a) => a !== "kennel")} className="w-full" />
        </div>
        <p className="text-xs text-ink-soft">10 pts par bonne réponse + bonus de rapidité (le temps des audios est décompté).</p>
        <button type="button" onClick={() => setPhase({ kind: "playing", plan: phase.plan, battle: phase.battle })} className="btn w-full bg-terracotta-strong text-ink">
          Entrer sur le ring
        </button>
      </div>
    );
  if (phase.kind === "playing")
    return (
      <QuizRunner
        plan={phase.plan}
        title={`Duel vs @${rival?.username ?? "?"}`}
        dog={dogInfo}
        battle
        onFinish={(o) => void onFinish(o, phase.plan, phase.battle)}
        onQuit={() => router.push("/duels")}
      />
    );

  const b = phase.battle;
  const finished = b?.status === "finished";
  const won = finished && b?.winner_id === userId;
  const theirScore = b ? (b.challenger_id === userId ? b.opponent_score : b.challenger_score) : null;

  return (
    <SessionRecap
      dog={dogInfo}
      results={phase.outcome.results}
      rewards={phase.rewards}
      saved={phase.saved}
      saveError={phase.error}
      timedOut={phase.outcome.timedOut}
      extra={
        <div className={`rounded-2xl p-4 ${finished ? (won ? "bg-meadow-soft" : b?.winner_id ? "bg-rose-soft" : "bg-lavender-soft") : "bg-caramel-soft"}`}>
          <p className="text-lg font-black">
            {finished
              ? won
                ? "🏆 Victoire ! +10 🍪 et +25 XP"
                : b?.winner_id
                  ? "Défaite de peu… +3 🍪 et +10 XP pour l'effort"
                  : "Égalité parfaite !"
              : `Défi envoyé à @${rival?.username} ! Il a 24 h pour te battre.`}
          </p>
          <p className="text-sm font-bold">
            Toi : {phase.totals.score} pts ({phase.totals.correct}/{phase.outcome.results.length} en {formatMs(phase.totals.time)})
            {finished && theirScore !== null && ` · @${rival?.username} : ${theirScore} pts`}
          </p>
        </div>
      }
      actions={
        <Link href="/duels" className="btn bg-terracotta-strong text-ink">
          <Swords className="h-5 w-5" aria-hidden="true" /> Duels
        </Link>
      }
    />
  );
}
