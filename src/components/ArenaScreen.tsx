"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Swords, Wifi, WifiOff } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { useReadyApp } from "./AppProvider";
import Dachshund, { type DogMood } from "./Dachshund";
import { ChoiceList, QuestionPrompt, Stimulus } from "./QuizRunner";
import SessionReview from "./SessionReview";
import { Meter } from "./ui";
import { saveSession } from "@/lib/api";
import { formatMs, loadBattle } from "@/lib/battles";
import { attackKind, attackName, battlePoints, friendlyError, type AnswerResult, type BattleRow, dogLook } from "@/lib/game";
import { usePrefs } from "@/lib/prefs";
import { battlePlan, effectiveMs } from "@/lib/selection";
import { loadProfiles, type PublicProfile } from "@/lib/social";
import { getSupabase } from "@/lib/supabase";
import type { DogRow } from "@/lib/game";

type Stage = "loading" | "error" | "lobby" | "countdown" | "question" | "over";

interface MyAnswer {
  chosen: number | null;
  correct: boolean;
  ms: number;
  points: number;
}
interface OppAnswer {
  correct: boolean;
  points: number;
}
interface Attack {
  by: "me" | "opp";
  kind: 1 | 2 | 3;
  name: string;
  points: number;
  key: number;
}
type Msg =
  | { t: "start" }
  | { t: "answer"; i: number; correct: boolean; points: number }
  | { t: "next"; i: number }
  | { t: "end" };

const REVEAL_MS = 1900;
const limitFor = (part: number) => (part === 1 ? 45 : part === 2 ? 32 : 25);

function QuestionTimer({ seconds, onExpire }: { seconds: number; onExpire: () => void }) {
  const [left, setLeft] = useState(seconds);
  const cb = useRef(onExpire);
  useEffect(() => {
    cb.current = onExpire;
  }, [onExpire]);
  useEffect(() => {
    const start = Date.now();
    let fired = false;
    const id = setInterval(() => {
      const l = Math.max(0, seconds - (Date.now() - start) / 1000);
      setLeft(l);
      if (l <= 0 && !fired) {
        fired = true;
        clearInterval(id);
        cb.current();
      }
    }, 200);
    return () => clearInterval(id);
  }, [seconds]);
  return <Meter value={left / seconds} label={`Temps restant : ${Math.ceil(left)} secondes`} tone={left < 8 ? "rose" : "lavender"} height="h-2.5" />;
}

export default function ArenaScreen() {
  const params = useSearchParams();
  const router = useRouter();
  const battleId = params.get("id");
  const { userId, profile, dog, refresh } = useReadyApp();
  const [prefs] = usePrefs();

  const [battle, setBattle] = useState<BattleRow | null>(null);
  const [rival, setRival] = useState<{ profile: PublicProfile; dog: DogRow | null } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("loading");
  const [index, setIndex] = useState(0);
  const [mine, setMine] = useState<Record<number, MyAnswer>>({});
  const [theirs, setTheirs] = useState<Record<number, OppAnswer>>({});
  const [resolved, setResolved] = useState<Record<number, true>>({});
  const [oppOnline, setOppOnline] = useState(false);
  const [oppLeft, setOppLeft] = useState(false);
  const [attack, setAttack] = useState<Attack | null>(null);
  const [count, setCount] = useState(3);
  const [final, setFinal] = useState<BattleRow | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const plan = useMemo(() => (battle ? battlePlan(battle.question_ids) : null), [battle]);
  const isHost = battle?.challenger_id === userId;
  const otherId = battle ? (isHost ? battle.opponent_id : battle.challenger_id) : null;

  // Références synchronisées pour les callbacks Realtime
  const chRef = useRef<RealtimeChannel | null>(null);
  const mineRef = useRef<Record<number, MyAnswer>>({});
  const theirsRef = useRef<Record<number, OppAnswer>>({});
  const indexRef = useRef(0);
  const stageRef = useRef<Stage>("loading");
  const oppOnlineRef = useRef(false);
  const shownAtRef = useRef(0);
  const resolvedRef = useRef<Set<number>>(new Set());
  const endedRef = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const attackKey = useRef(0);
  const resolveRef = useRef<(i: number) => void>(() => {});
  const handlers = useRef<{ onMsg: (m: Msg) => void; onPresence: (online: boolean) => void }>({
    onMsg: () => {},
    onPresence: () => {},
  });

  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const setStageBoth = (s: Stage) => {
    stageRef.current = s;
    setStage(s);
  };
  const send = (m: Msg) => {
    void chRef.current?.send({ type: "broadcast", event: "arena", payload: m });
  };

  // Chargement du duel
  useEffect(() => {
    let alive = true;
    (async () => {
      if (!battleId) throw new Error("missing");
      const b = await loadBattle(battleId);
      if (!alive) return;
      if (!b || b.mode !== "realtime" || (b.challenger_id !== userId && b.opponent_id !== userId)) {
        setError("Cette arène est introuvable.");
        return setStageBoth("error");
      }
      const other = b.challenger_id === userId ? b.opponent_id : b.challenger_id;
      const people = await loadProfiles([other]);
      if (!alive) return;
      setRival(people[other] ?? null);
      setBattle(b);
      if (b.status === "finished") {
        setFinal(b);
        endedRef.current = true;
        setStageBoth("over");
      } else setStageBoth("lobby");
    })().catch(() => {
      if (!alive) return;
      setError("Impossible de charger l'arène.");
      setStageBoth("error");
    });
    return () => {
      alive = false;
    };
  }, [battleId, userId]);

  const hp = useMemo(() => {
    const dealt = (r: Record<number, { points: number }>) => Object.values(r).reduce((n, a) => n + a.points, 0);
    return { me: Math.max(0, 100 - dealt(theirs)), opp: Math.max(0, 100 - dealt(mine)) };
  }, [mine, theirs]);

  const endGame = useCallback(async () => {
    if (endedRef.current || !battle || !plan) return;
    endedRef.current = true;
    timers.current.forEach(clearTimeout);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setStageBoth("over");
    const answers = mineRef.current;
    const results: AnswerResult[] = Object.entries(answers).map(([i, a]) => {
      const it = plan.items[Number(i)];
      return {
        questionId: it.questions[0].id,
        exerciseId: it.exercise.id,
        part: it.exercise.part,
        skill: it.questions[0].skill,
        level: it.exercise.level,
        correct: a.correct,
        chosen: a.chosen,
        ms: a.ms,
        bone: false,
      };
    });
    const score = Object.values(answers).reduce((n, a) => n + a.points, 0);
    const correct = Object.values(answers).filter((a) => a.correct).length;
    const time = Object.values(answers).reduce((n, a) => n + a.ms, 0);
    try {
      const { data, error: e } = await getSupabase().rpc("submit_battle_result", {
        p_battle: battle.id,
        p_score: score,
        p_correct: correct,
        p_time_ms: Math.min(time, 3_600_000),
      });
      if (e) throw e;
      const row = data as BattleRow;
      if (row.status === "finished") setFinal(row);
      if (results.length) await saveSession(profile, results, 0, results.length === plan.items.length);
      void refresh();
    } catch (e) {
      setSaveError(friendlyError(e));
    }
  }, [battle, plan, profile, refresh]);

  const goQuestion = useCallback(
    (i: number) => {
      if (!plan || endedRef.current) return;
      indexRef.current = i;
      setIndex(i);
      shownAtRef.current = Date.now();
      setStageBoth("question");
      window.scrollTo({ top: 0, behavior: "smooth" });
      // Filet de sécurité : si l'adversaire ne répond jamais, on avance quand même
      const limit = limitFor(plan.items[i].exercise.part);
      later(() => {
        if (indexRef.current === i && (isHost || !oppOnlineRef.current)) resolveRef.current(i);
      }, (limit + 5) * 1000);
    },
    [plan, isHost],
  );

  const resolve = (i: number) => {
    if (!plan || resolvedRef.current.has(i) || endedRef.current) return;
    resolvedRef.current.add(i);
    setResolved((r) => ({ ...r, [i]: true }));
    later(() => {
      const dealtByMe = Object.values(mineRef.current).reduce((n, a) => n + a.points, 0);
      const dealtByOpp = Object.values(theirsRef.current).reduce((n, a) => n + a.points, 0);
      const ko = dealtByMe >= 100 || dealtByOpp >= 100;
      if (ko || i >= plan.items.length - 1) {
        send({ t: "end" });
        void endGame();
      } else {
        send({ t: "next", i: i + 1 });
        goQuestion(i + 1);
      }
    }, REVEAL_MS);
  };

  const checkResolve = (i: number) => {
    const driver = isHost || !oppOnlineRef.current;
    if (!driver) return;
    if (mineRef.current[i] && (theirsRef.current[i] || !oppOnlineRef.current)) resolve(i);
  };

  const triggerAttack = (by: "me" | "opp", ms: number, points: number) => {
    const key = ++attackKey.current;
    setAttack({ by, kind: attackKind(ms), name: attackName(ms), points, key });
    later(() => setAttack((a) => (a?.key === key ? null : a)), 1400);
  };

  const answer = (choice: number | null) => {
    if (!plan || stageRef.current !== "question") return;
    const i = indexRef.current;
    if (mineRef.current[i]) return;
    const it = plan.items[i];
    const q = it.questions[0];
    const ms = Date.now() - shownAtRef.current;
    const correct = choice !== null && choice === q.answer;
    const points = battlePoints(correct, effectiveMs(it.exercise.part, ms));
    const a = { chosen: choice, correct, ms, points };
    mineRef.current = { ...mineRef.current, [i]: a };
    setMine(mineRef.current);
    send({ t: "answer", i, correct, points });
    if (correct) triggerAttack("me", effectiveMs(it.exercise.part, ms), points);
    checkResolve(i);
  };

  const beginCountdown = () => {
    if (stageRef.current !== "lobby") return;
    setStageBoth("countdown");
    setCount(3);
    later(() => setCount(2), 1000);
    later(() => setCount(1), 2000);
    later(() => goQuestion(0), 3000);
  };

  // Gestionnaires toujours à jour pour le canal Realtime
  useEffect(() => {
    resolveRef.current = resolve;
    handlers.current = {
      onPresence: (online) => {
        oppOnlineRef.current = online;
        setOppOnline(online);
        if (!online && (stageRef.current === "question" || stageRef.current === "countdown")) {
          setOppLeft(true);
          checkResolve(indexRef.current);
        }
        if (online && stageRef.current === "lobby" && isHost && battle) {
          later(() => {
            if (stageRef.current !== "lobby" || !oppOnlineRef.current) return;
            send({ t: "start" });
            void getSupabase().rpc("start_live_battle", { p_battle: battle.id });
            beginCountdown();
          }, 900);
        }
      },
      onMsg: (m) => {
        if (m.t === "start") beginCountdown();
        else if (m.t === "answer") {
          if (theirsRef.current[m.i]) return;
          theirsRef.current = { ...theirsRef.current, [m.i]: { correct: m.correct, points: m.points } };
          setTheirs(theirsRef.current);
          if (m.correct) triggerAttack("opp", m.points >= 15 ? 4000 : m.points >= 13 ? 8000 : 20000, m.points);
          checkResolve(m.i);
        } else if (m.t === "next") {
          resolvedRef.current.add(m.i - 1);
          setResolved((r) => ({ ...r, [m.i - 1]: true }));
          goQuestion(m.i);
        } else if (m.t === "end") void endGame();
      },
    };
  });

  // Canal Realtime : présence + broadcast + suivi de la ligne du duel
  useEffect(() => {
    if (!battle || !otherId || battle.status === "finished") return;
    const sb = getSupabase();
    const ch = sb.channel(`arena:${battle.id}`, {
      config: { broadcast: { self: false }, presence: { key: userId } },
    });
    ch.on("presence", { event: "sync" }, () => {
      handlers.current.onPresence(Object.keys(ch.presenceState()).includes(otherId));
    })
      .on("broadcast", { event: "arena" }, ({ payload }) => handlers.current.onMsg(payload as Msg))
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "battles", filter: `id=eq.${battle.id}` },
        (p) => {
          const row = p.new as BattleRow;
          if (row.status === "finished") setFinal(row);
        },
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") void ch.track({ joined_at: new Date().toISOString() });
      });
    chRef.current = ch;
    return () => {
      chRef.current = null;
      void sb.removeChannel(ch);
    };
  }, [battle, otherId, userId]);

  const cancel = async () => {
    if (battle) await getSupabase().from("battles").delete().eq("id", battle.id);
    router.push("/duels");
  };

  // ───────────── Rendu ─────────────

  if (stage === "loading") return <p className="py-10 text-center font-bold text-ink-soft">Ouverture de l&apos;arène…</p>;
  if (stage === "error" || !battle || !plan)
    return (
      <div className="card mx-auto max-w-lg p-6 text-center">
        <p className="text-lg font-black">{error ?? "Arène introuvable."}</p>
        <Link href="/duels" className="btn mt-4 bg-caramel-strong text-ink">
          Retour aux duels
        </Link>
      </div>
    );

  const rivalName = rival?.profile.username ?? "adversaire";
  const rivalDogName = rival?.dog?.name ?? "son teckel";
  const myMood: DogMood =
    attack?.by === "me" ? "attack" : attack?.by === "opp" ? "hurt" : hp.me <= 0 ? "sad_supportive" : stage === "over" && hp.me >= hp.opp ? "excited" : stage === "over" ? "idle" : "fight";
  const oppMood: DogMood =
    attack?.by === "opp" ? "attack" : attack?.by === "me" ? "hurt" : hp.opp <= 0 ? "sad_supportive" : stage === "over" ? "idle" : "fight";

  const ring = (
    <section className="card overflow-hidden">
      <div className="relative bg-gradient-to-b from-terracotta-soft via-rose-soft to-caramel px-3 pb-3 pt-4">
        <div className="mb-2 grid grid-cols-2 gap-4 text-sm font-black">
          <div>
            <p className="truncate">
              {dog.name} <span className="font-bold text-ink-soft">(toi)</span>
            </p>
            <Meter value={hp.me / 100} label={`Endurance de ${dog.name} : ${hp.me}`} tone="meadow" height="h-3.5" />
          </div>
          <div className="text-right">
            <p className="flex items-center justify-end gap-1 truncate">
              {rivalDogName} <span className="font-bold text-ink-soft">(@{rivalName})</span>
              {oppOnline ? <Wifi className="h-4 w-4 text-meadow-ink" aria-label="connecté" /> : <WifiOff className="h-4 w-4 text-ink-soft" aria-label="déconnecté" />}
            </p>
            <Meter value={hp.opp / 100} label={`Endurance de ${rivalDogName} : ${hp.opp}`} tone="rose" height="h-3.5" />
          </div>
        </div>
        <div className="relative flex items-end justify-between">
          <div className="w-[44%] max-w-[260px]">
            <Dachshund {...dogLook(dog)} mood={myMood} attackType={attack?.kind ?? 1} className="w-full" />
          </div>
          <div className="w-[44%] max-w-[260px]">
            {rival?.dog ? (
              <Dachshund {...dogLook(rival.dog)} mood={oppMood} attackType={attack?.kind ?? 1} flip className="w-full" />
            ) : null}
          </div>
          <AnimatePresence>
            {attack && (
              <motion.div
                key={attack.key}
                initial={{ opacity: 0, scale: 0.6, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.2 }}
                className={`absolute top-0 rounded-full px-4 py-2 text-sm font-black shadow-soft ${
                  attack.by === "me" ? "left-1/2 -translate-x-1/2 bg-meadow text-meadow-ink" : "left-1/2 -translate-x-1/2 bg-rose text-rose-ink"
                }`}
                role="status"
              >
                {attack.by === "me" ? "💥 " : "😵 "}
                {attack.name} ! −{attack.points}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );

  if (stage === "lobby" || stage === "countdown")
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        {ring}
        <section className="card space-y-3 p-6 text-center">
          <Swords className="mx-auto h-8 w-8 text-terracotta-ink" aria-hidden="true" />
          {stage === "countdown" ? (
            <motion.p key={count} initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-6xl font-black">
              {count}
            </motion.p>
          ) : (
            <>
              <h1 className="text-2xl font-black">Arène live vs @{rivalName}</h1>
              <p className="text-ink-soft">
                {oppOnline
                  ? "Ton adversaire est là ! Le combat commence…"
                  : isHost
                    ? `Invitation envoyée. Le combat démarre dès que @${rivalName} ouvre l'arène depuis son onglet Duels.`
                    : `En attente de @${rivalName}…`}
              </p>
              <p className="text-xs text-ink-soft">
                10 questions. Chaque bonne réponse rapide déclenche une attaque : Aboiement Supersonique (−15), Charge Saucisse (−13) ou
                Regard de Chien Battu (−10/11). Premier à 0 d&apos;endurance : K.O. !
              </p>
              <button type="button" onClick={() => void cancel()} className="text-sm font-bold text-ink-soft underline">
                Annuler l&apos;arène
              </button>
            </>
          )}
        </section>
      </div>
    );

  if (stage === "over") {
    const myScore = Object.values(mine).reduce((n, a) => n + a.points, 0);
    const oppScore = Object.values(theirs).reduce((n, a) => n + a.points, 0);
    const winner = final ? final.winner_id : null;
    const decided = !!final;
    const results: AnswerResult[] = Object.entries(mine).map(([i, a]) => {
      const it = plan.items[Number(i)];
      return {
        questionId: it.questions[0].id,
        exerciseId: it.exercise.id,
        part: it.exercise.part,
        skill: it.questions[0].skill,
        level: it.exercise.level,
        correct: a.correct,
        chosen: a.chosen,
        ms: a.ms,
        bone: false,
      };
    });
    const mySide = final ? (final.challenger_id === userId ? final.challenger_score : final.opponent_score) : myScore;
    const oppSide = final ? (final.challenger_id === userId ? final.opponent_score : final.challenger_score) : oppScore;
    const myTime = final ? (final.challenger_id === userId ? final.challenger_time_ms : final.opponent_time_ms) : null;
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        {ring}
        <section className="card space-y-3 p-6 text-center">
          <p className="text-3xl font-black">
            {!decided
              ? "Combat terminé !"
              : winner === userId
                ? "🏆 Victoire !"
                : winner
                  ? `${rivalDogName} l'emporte !`
                  : "Égalité parfaite !"}
          </p>
          <p className="text-lg font-bold">
            {dog.name} {mySide ?? myScore} pts — {oppSide ?? oppScore} pts {rivalDogName}
          </p>
          {!decided && <p className="text-sm text-ink-soft">En attente de l&apos;enregistrement du score de @{rivalName}…</p>}
          {decided && (
            <p className="text-sm text-ink-soft">
              {winner === userId ? "+10 🍪 et +25 XP" : "+3 🍪 et +10 XP pour l'effort"} · ton temps : {formatMs(myTime)}
            </p>
          )}
          {saveError && <p className="text-sm font-bold text-rose-ink">{saveError}</p>}
          <div className="flex flex-wrap justify-center gap-2">
            <Link href="/duels" className="btn bg-terracotta-strong text-ink">
              Retour aux duels
            </Link>
            <Link href="/" className="btn bg-white text-ink">
              Maison
            </Link>
          </div>
        </section>
        {results.length > 0 && <SessionReview results={results} />}
      </div>
    );
  }

  // Question en cours
  const it = plan.items[index];
  const q = it.questions[0];
  const my = mine[index];
  const their = theirs[index];
  const isResolved = !!resolved[index];
  return (
    <div className="space-y-4">
      {ring}
      {oppLeft && !oppOnline && (
        <p className="rounded-2xl bg-caramel-soft px-4 py-2 text-sm font-bold text-caramel-ink">
          @{rivalName} a quitté l&apos;arène : tu peux finir le combat seul.
        </p>
      )}
      <div className="card flex items-center gap-3 px-4 py-3">
        <span className="text-sm font-black">
          Question {index + 1} / {plan.items.length}
        </span>
        <div className="flex-1">
          {!my && <QuestionTimer key={index} seconds={limitFor(it.exercise.part)} onExpire={() => answer(null)} />}
          {my && <Meter value={1} label="Réponse envoyée" tone="meadow" height="h-2.5" />}
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-black ${their ? "bg-lavender text-lavender-ink" : "bg-cream text-ink-soft"}`}>
          {their ? `@${rivalName} a répondu` : `@${rivalName} réfléchit…`}
        </span>
      </div>
      <div className={`grid items-start gap-4 ${it.exercise.part !== 5 ? "lg:grid-cols-2" : ""}`}>
        {it.exercise.part !== 5 && (
          <Stimulus key={it.exercise.id} ex={it.exercise} answers={my ? { [q.id]: my.chosen } : {}} currentQuestionId={q.id} revealScript={isResolved} />
        )}
        <div className={`card p-5 ${it.exercise.part === 5 ? "mx-auto w-full max-w-2xl" : ""}`}>
          <p className="mb-2 text-xs font-black uppercase tracking-wider text-ink-soft">Part {it.exercise.part}</p>
          <QuestionPrompt ex={it.exercise} q={q} qi={0} answered={isResolved} />
          <ChoiceList
            ex={it.exercise}
            q={q}
            chosen={my ? my.chosen : undefined}
            onChoose={(i) => answer(i)}
            hideSpoken={!prefs.showScript}
            revealAnswer={isResolved}
          />
          {my && (
            <p className={`mt-3 rounded-2xl px-3 py-2 text-sm font-black ${my.correct ? "bg-meadow-soft text-meadow-ink" : "bg-rose-soft text-rose-ink"}`}>
              {my.chosen === null ? "Temps écoulé !" : my.correct ? `Touché ! +${my.points} pts` : "Raté…"}
              {isResolved && their && ` · @${rivalName} : ${their.correct ? `juste (+${their.points})` : "raté"}`}
              {!isResolved && " · en attente de l'adversaire…"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
