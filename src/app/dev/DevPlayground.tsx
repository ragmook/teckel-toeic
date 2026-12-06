"use client";

import { createClient } from "@supabase/supabase-js";
import { useMemo, useState } from "react";
import { AppContext, type AppContextValue } from "@/components/AppProvider";
import Dachshund, { type DogMood } from "@/components/Dachshund";
import DachshundRoom from "@/components/DachshundRoom";
import Garden from "@/components/Garden";
import QuizRunner, { type QuizOutcome } from "@/components/QuizRunner";
import SessionRecap from "@/components/SessionRecap";
import { computeRewards, type AccessoryId, type BoneRow, type Coat, type DogRow, type ProfileRow } from "@/lib/game";
import { battlePlan, buildSession, pickBattleQuestions, type SessionPlan } from "@/lib/selection";

const COATS: Coat[] = ["black_tan", "chocolate", "dapple", "long_hair"];
const MOODS: DogMood[] = ["idle", "happy", "excited", "petting", "eating", "thinking", "sad_supportive", "sleeping", "attack", "hurt"];
const LOOKS: AccessoryId[][] = [[], ["bandana", "collar"], ["beret", "glasses", "sweater"], ["duo_scarf", "glasses"]];

/** Données factices : le banc d'essai n'écrit rien en base. */
const FAKE_PROFILE: ProfileRow = {
  id: "dev",
  username: "dev_teckel",
  toeic_score: null,
  target_score: 785,
  est_score: 600,
  streak_count: 3,
  last_study_date: null,
  kibbles: 42,
  xp: 120,
  total_answers: 30,
  correct_answers: 21,
  stats: {},
  created_at: "2026-12-01T10:00:00Z",
};
const FAKE_DOG: DogRow = {
  id: "dog",
  user_id: "dev",
  name: "Noisette",
  coat_type: "dapple",
  hunger: 60,
  happiness: 50,
  last_fed_at: "2026-12-06T08:00:00Z",
  last_petted_at: "2026-12-06T08:00:00Z",
  equipped_accessories: ["bandana", "kennel"],
  unlocked_accessories: ["bandana", "kennel"],
};

function FakeApp({ children, napping }: { children: React.ReactNode; napping: boolean }) {
  const [profile, setProfile] = useState(FAKE_PROFILE);
  const [dog, setDog] = useState(FAKE_DOG);
  const value: AppContextValue = useMemo(
    () => ({
      status: "ready",
      userId: "dev",
      email: null,
      profile: { ...profile, last_study_date: napping ? "2026-11-20" : new Date().toISOString().slice(0, 10) },
      dog,
      inbox: { barks: [], pendingBattles: 0, friendRequests: 0 },
      refresh: async () => {},
      refreshInbox: async () => {},
      patchProfile: (p) => setProfile((x) => ({ ...x, ...p })),
      patchDog: (d) => setDog((x) => ({ ...x, ...d })),
      signOut: async () => {},
    }),
    [dog, napping, profile],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

function RealtimeTest() {
  const [log, setLog] = useState<string[]>([]);
  const run = async () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
    const opts = { auth: { persistSession: false, autoRefreshToken: false, storageKey: `dev-${Math.random()}` } };
    const a = createClient(url, key, opts);
    const b = createClient(url, key, opts);
    const name = `arena:dev-${Math.random().toString(36).slice(2)}`;
    const push = (m: string) => setLog((l) => [...l, m]);
    const chB = b.channel(name, { config: { presence: { key: "B" } } });
    chB.on("broadcast", { event: "arena" }, ({ payload }) => push(`B a reçu : ${JSON.stringify(payload)}`))
      .on("presence", { event: "sync" }, () => push(`B voit la présence : ${Object.keys(chB.presenceState()).join(", ")}`))
      .subscribe((s) => {
        push(`B : ${s}`);
        if (s === "SUBSCRIBED") void chB.track({ ok: true });
      });
    const chA = a.channel(name, { config: { presence: { key: "A" } } });
    chA.subscribe(async (s) => {
      push(`A : ${s}`);
      if (s === "SUBSCRIBED") {
        await chA.track({ ok: true });
        setTimeout(() => void chA.send({ type: "broadcast", event: "arena", payload: { t: "answer", i: 0, correct: true, points: 15 } }), 1200);
        setTimeout(() => {
          void a.removeChannel(chA);
          void b.removeChannel(chB);
          push("Canaux fermés.");
        }, 4000);
      }
    });
  };
  return (
    <section className="card space-y-2 p-4">
      <button type="button" className="btn bg-lavender-strong text-ink" onClick={() => void run()}>
        Tester Realtime (2 clients anonymes)
      </button>
      <ul className="text-sm" data-testid="rt-log">
        {log.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ul>
    </section>
  );
}

export default function DevPlayground() {
  const [tab, setTab] = useState<"dogs" | "room" | "quiz" | "realtime">("dogs");
  const [napping, setNapping] = useState(false);
  const [plan, setPlan] = useState<SessionPlan | null>(null);
  const [outcome, setOutcome] = useState<QuizOutcome | null>(null);
  const bones: BoneRow[] = [
    { id: "b1", question_id: "p5-c1-q1", next_review_at: "2026-01-01T00:00:00Z", mastery_level: 0, created_at: "" },
    { id: "b2", question_id: "p3-c2-q2", next_review_at: "2026-01-01T00:00:00Z", mastery_level: 1, created_at: "" },
    { id: "b3", question_id: "p2-f1-q1", next_review_at: "2099-01-01T00:00:00Z", mastery_level: 0, created_at: "" },
    { id: "b4", question_id: "p6-f1-q2", next_review_at: "2026-01-01T00:00:00Z", mastery_level: 2, created_at: "" },
  ];

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <h1 className="text-2xl font-black">Banc d&apos;essai (dev)</h1>
      <div className="flex flex-wrap gap-2">
        {(["dogs", "room", "quiz", "realtime"] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={`btn px-4 py-2 text-sm ${tab === t ? "bg-caramel-strong" : "bg-white"}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === "dogs" && (
        <>
          <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {COATS.map((c, i) => (
              <div key={c} className="card p-3">
                <p className="text-sm font-bold">{c}</p>
                <Dachshund coat={c} mood="happy" accessories={LOOKS[i]} className="w-full" />
              </div>
            ))}
          </section>
          <section className="grid grid-cols-2 gap-4 md:grid-cols-5">
            {MOODS.map((m) => (
              <div key={m} className="card p-3">
                <p className="text-sm font-bold">{m}</p>
                <Dachshund coat="black_tan" mood={m} className="w-full" />
              </div>
            ))}
          </section>
        </>
      )}

      {tab === "room" && (
        <FakeApp napping={napping}>
          <label className="flex items-center gap-2 font-bold">
            <input type="checkbox" checked={napping} onChange={(e) => setNapping(e.target.checked)} /> Sieste (48 h sans réviser)
          </label>
          <DachshundRoom key={String(napping)} greeting="Coucou ! Caresse-moi ou lance la balle." />
          <Garden bones={bones} now={Date.parse("2026-12-06T12:00:00Z")} dogName="Noisette" />
        </FakeApp>
      )}

      {tab === "quiz" && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn bg-white px-4 py-2 text-sm"
              onClick={() => {
                setOutcome(null);
                setPlan(buildSession({ mode: "express", timed: true, est: 600, stats: {}, dueBones: ["p5-c1-q1", "p3-c2-q2"] }));
              }}
            >
              Balade Express (avec 2 os)
            </button>
            {[1, 3, 6, 7].map((p) => (
              <button
                key={p}
                type="button"
                className="btn bg-white px-4 py-2 text-sm"
                onClick={() => {
                  setOutcome(null);
                  setPlan(buildSession({ mode: "part", part: p as 1, timed: false, est: 600, stats: {}, dueBones: [] }));
                }}
              >
                Part {p}
              </button>
            ))}
            <button
              type="button"
              className="btn bg-white px-4 py-2 text-sm"
              onClick={() => {
                setOutcome(null);
                setPlan(battlePlan(pickBattleQuestions(600)));
              }}
            >
              Duel (10 q.)
            </button>
          </div>
          {plan && !outcome && (
            <QuizRunner
              key={plan.items.map((i) => i.exercise.id).join()}
              plan={plan}
              dog={{ name: "Noisette", coat: "dapple", accessories: ["bandana"] }}
              napping={napping}
              battle={plan.mode === "battle"}
              onFinish={setOutcome}
              onQuit={() => setPlan(null)}
            />
          )}
          {outcome && (
            <SessionRecap
              dog={{ name: "Noisette", coat: "dapple", accessories: ["bandana"] }}
              results={outcome.results}
              rewards={computeRewards(outcome.results, outcome.maxCombo, outcome.completed)}
              saved={{ streak: 4, total: outcome.results.length, correct: 0, new_bones: 1, crunched: 1, duo_completed: false }}
              timedOut={outcome.timedOut}
            />
          )}
        </div>
      )}

      {tab === "realtime" && <RealtimeTest />}
    </main>
  );
}
