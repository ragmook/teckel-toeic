"use client";

import { createClient } from "@supabase/supabase-js";
import { useMemo, useState } from "react";
import { AppContext, type AppContextValue } from "@/components/AppProvider";
import DachshundEngine, { type AttackType, type Pose } from "@/components/DachshundEngine";
import QuizRunner, { type QuizOutcome } from "@/components/QuizRunner";
import SessionRecap from "@/components/SessionRecap";
import DressingScreen from "@/components/DressingScreen";
import TrainScreen from "@/components/TrainScreen";
import HomeScene from "@/components/world/HomeScene";
import WorldPanel from "@/components/world/WorldPanel";
import { COAT_ORDER, COATS, computeRewards, THEMES, type DogInfo, type DogRow, type ProfileRow, type RoomTheme, type WearableId } from "@/lib/game";
import { battlePlan, buildSession, pickBattleQuestions, type SessionPlan } from "@/lib/selection";

const POSES: Pose[] = ["stand", "walk", "run", "sit", "sleep", "eat", "bark", "petted", "hop", "dig", "fight", "hurt"];
const LOOKS: WearableId[][] = [
  [],
  ["hachimaki", "gold_collar"],
  ["beret", "round_glasses", "sailor_sweater"],
  ["duo_scarf", "round_glasses"],
  ["bow_tie", "champion_crown"],
  ["red_scarf"],
];
const ATTACKS: { type: AttackType; label: string }[] = [
  { type: 1, label: "Charge Saucisse" },
  { type: 2, label: "Aboiement Supersonique" },
  { type: 3, label: "Regard de Chien Battu" },
];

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
  fur_length: "short",
  personality: "playful",
  room_theme: "cosy",
  hunger: 60,
  happiness: 50,
  last_fed_at: "2026-12-06T08:00:00Z",
  last_petted_at: "2026-12-06T08:00:00Z",
  equipped_accessories: ["hachimaki", "kennel"],
  unlocked_accessories: ["hachimaki", "kennel"],
};
const DEV_DOG: DogInfo = { name: "Noisette", coat: "dapple", fur: "short", accessories: ["hachimaki"], personality: "playful" };

function FakeApp({ children, napping, theme }: { children: React.ReactNode; napping: boolean; theme: RoomTheme }) {
  const [profile, setProfile] = useState(FAKE_PROFILE);
  const [dog, setDog] = useState(FAKE_DOG);
  const value: AppContextValue = useMemo(
    () => ({
      status: "ready",
      userId: "dev",
      email: null,
      profile: { ...profile, last_study_date: napping ? "2026-11-20" : new Date().toISOString().slice(0, 10) },
      dog: { ...dog, room_theme: theme },
      inbox: { barks: [], pendingBattles: 1, friendRequests: 1 },
      refresh: async () => {},
      refreshInbox: async () => {},
      patchProfile: (p) => setProfile((x) => ({ ...x, ...p })),
      patchDog: (d) => setDog((x) => ({ ...x, ...d })),
      signOut: async () => {},
    }),
    [dog, napping, profile, theme],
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
  const [tab, setTab] = useState<"dogs" | "poses" | "home" | "desk" | "dressing" | "quiz" | "realtime">("dogs");
  const [napping, setNapping] = useState(false);
  const [theme, setTheme] = useState<RoomTheme>("cosy");
  const [plan, setPlan] = useState<SessionPlan | null>(null);
  const [outcome, setOutcome] = useState<QuizOutcome | null>(null);

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <h1 className="text-2xl font-black">Banc d&apos;essai (dev)</h1>
      <div className="relative z-[60] flex flex-wrap gap-2">
        {(["dogs", "poses", "home", "desk", "dressing", "quiz", "realtime"] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={`btn px-4 py-2 text-sm ${tab === t ? "bg-caramel-strong" : "bg-white"}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === "dogs" && (
        <section className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {COAT_ORDER.flatMap((c, i) =>
            (["short", "long"] as const).map((fur) => (
              <div key={`${c}-${fur}`} className="card p-3">
                <p className="text-sm font-bold">
                  {COATS[c].label} · {fur}
                </p>
                <DachshundEngine coat={c} fur={fur} pose="stand" expression="happy" happiness={70} accessories={LOOKS[i]} lookAtPointer className="w-full" />
              </div>
            )),
          )}
        </section>
      )}

      {tab === "poses" && (
        <>
          <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {POSES.map((p) => (
              <div key={p} className="card p-3">
                <p className="text-sm font-bold">{p}</p>
                <DachshundEngine coat="black_tan" pose={p} happiness={p === "petted" ? 100 : 50} lookAtPointer className="w-full" />
              </div>
            ))}
          </section>
          <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {ATTACKS.map((a) => (
              <div key={a.type} className="card p-3">
                <p className="text-sm font-bold">
                  attack {a.type} · {a.label}
                </p>
                <DachshundEngine coat="red" fur="long" pose="attack" attackType={a.type} accessories={["hachimaki"]} className="w-full" />
              </div>
            ))}
          </section>
        </>
      )}

      {tab === "home" && (
        <FakeApp napping={napping} theme={theme}>
          <HomeScene key={`${napping}-${theme}`} />
          <div className="fixed bottom-3 left-3 z-[70] flex flex-wrap items-center gap-2 rounded-2xl bg-white/90 p-2 text-sm font-bold shadow">
            <label className="flex items-center gap-1">
              <input type="checkbox" checked={napping} onChange={(e) => setNapping(e.target.checked)} /> Sieste
            </label>
            {(Object.keys(THEMES) as RoomTheme[]).map((t) => (
              <button key={t} type="button" onClick={() => setTheme(t)} className={`rounded-full px-2 py-0.5 ${theme === t ? "bg-caramel-strong" : "bg-cream"}`}>
                {t}
              </button>
            ))}
            <button type="button" onClick={() => setTab("dogs")} className="rounded-full bg-cream px-2 py-0.5">
              ✕
            </button>
          </div>
        </FakeApp>
      )}

      {tab === "desk" && (
        <FakeApp napping={false} theme={theme}>
          <WorldPanel place="desk" title="Le bureau d'étude">
            <TrainScreen />
          </WorldPanel>
        </FakeApp>
      )}

      {tab === "dressing" && (
        <FakeApp napping={false} theme={theme}>
          <WorldPanel place="wardrobe" title="L'armoire & l'atelier">
            <DressingScreen />
          </WorldPanel>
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
              dog={DEV_DOG}
              napping={napping}
              battle={plan.mode === "battle"}
              onFinish={setOutcome}
              onQuit={() => setPlan(null)}
            />
          )}
          {outcome && (
            <SessionRecap
              dog={DEV_DOG}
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
