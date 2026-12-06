"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useReadyApp } from "./AppProvider";
import QuizRunner, { type QuizOutcome } from "./QuizRunner";
import SessionRecap from "./SessionRecap";
import { dueBoneIds, loadBones, saveSession, type SessionSaveResult } from "@/lib/api";
import { friendlyError, isNapping, type Rewards } from "@/lib/game";
import { buildSession, type SessionMode, type SessionPlan } from "@/lib/selection";
import type { Part } from "@/lib/types";
import { useToday } from "@/hooks/useLocalStorage";

type Phase =
  | { kind: "loading" }
  | { kind: "empty" }
  | { kind: "playing"; plan: SessionPlan }
  | { kind: "recap"; outcome: QuizOutcome; rewards: Rewards | null; saved: SessionSaveResult | null; error: string | null };

export default function PlayScreen() {
  const params = useSearchParams();
  const router = useRouter();
  const { profile, dog, userId, refresh } = useReadyApp();
  const today = useToday();
  const mode = (params.get("mode") ?? "express") as SessionMode;
  const part = Number(params.get("part")) as Part;
  const timed = params.get("timed") === "1";
  const [phase, setPhase] = useState<Phase>({ kind: "loading" });
  const [napping] = useState(() => isNapping(profile, today));

  // La session est construite une seule fois, à l'arrivée sur la page
  useEffect(() => {
    let alive = true;
    loadBones(userId)
      .then((bones) => {
        if (!alive) return;
        const plan = buildSession({
          mode,
          part: part >= 1 && part <= 7 ? part : undefined,
          timed,
          est: profile.est_score,
          stats: profile.stats ?? {},
          dueBones: dueBoneIds(bones, Date.now()),
        });
        setPhase(plan && plan.items.length ? { kind: "playing", plan } : { kind: "empty" });
      })
      .catch(() => alive && setPhase({ kind: "empty" }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onFinish = useCallback(
    async (outcome: QuizOutcome) => {
      setPhase({ kind: "recap", outcome, rewards: null, saved: null, error: null });
      window.scrollTo({ top: 0 });
      if (!outcome.results.length) return;
      try {
        const { saved, rewards } = await saveSession(profile, outcome.results, outcome.maxCombo, outcome.completed);
        setPhase({ kind: "recap", outcome, rewards, saved, error: null });
        void refresh();
      } catch (e) {
        setPhase({ kind: "recap", outcome, rewards: null, saved: null, error: `Enregistrement impossible : ${friendlyError(e)}` });
      }
    },
    [profile, refresh],
  );

  const dogInfo = { name: dog.name, coat: dog.coat_type, accessories: dog.equipped_accessories };

  if (phase.kind === "loading") return <p className="py-10 text-center font-bold text-ink-soft">{dog.name} prépare la balade…</p>;
  if (phase.kind === "empty")
    return (
      <div className="card mx-auto max-w-lg p-6 text-center">
        <p className="text-lg font-black">Rien à ronger pour l&apos;instant 🦴</p>
        <p className="mt-1 text-ink-soft">Les os enterrés ressortent le lendemain de l&apos;erreur.</p>
        <Link href="/balade" className="btn mt-4 bg-caramel-strong text-ink">
          Choisir une autre balade
        </Link>
      </div>
    );
  if (phase.kind === "playing")
    return (
      <QuizRunner
        plan={phase.plan}
        title={mode === "express" ? "Balade Express" : mode === "bones" ? "Les Os à ronger" : undefined}
        dog={dogInfo}
        napping={napping}
        onFinish={(o) => void onFinish(o)}
        onQuit={() => router.push("/")}
      />
    );
  return (
    <SessionRecap
      dog={dogInfo}
      results={phase.outcome.results}
      rewards={phase.rewards}
      saved={phase.saved}
      saveError={phase.error}
      timedOut={phase.outcome.timedOut}
    />
  );
}
