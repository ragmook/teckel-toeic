"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { useState } from "react";
import { useApp } from "./AppProvider";
import DachshundEngine, { type Expression, type Pose } from "./DachshundEngine";
import DialogueBox from "./world/DialogueBox";
import {
  COAT_ORDER,
  COATS,
  FUR_LABEL,
  PERSONALITIES,
  friendlyError,
  type Coat,
  type FurLength,
  type Personality,
  type WearableId,
} from "@/lib/game";
import { TARGET_OPTIONS, validateScore } from "@/lib/levels";
import { sfx } from "@/lib/sound";
import { getSupabase } from "@/lib/supabase";

type Step = "dog" | "persona" | "username" | "score";
const STEPS: Step[] = ["dog", "persona", "username", "score"];

const PERSONA_POSE: Record<Personality, { pose: Pose; expression: Expression; look: WearableId[] }> = {
  playful: { pose: "hop", expression: "excited", look: [] },
  foodie: { pose: "sit", expression: "happy", look: ["bow_tie"] },
  nerd: { pose: "sit", expression: "think", look: ["round_glasses"] },
  fighter: { pose: "fight", expression: "excited", look: ["hachimaki"] },
};

/** Adoption : robe, poil, prénom, caractère, pseudo, puis score TOEIC facultatif. */
export default function AdoptScreen() {
  const { refresh, signOut } = useApp();
  const [step, setStep] = useState<Step>("dog");
  const [coat, setCoat] = useState<Coat>("black_tan");
  const [fur, setFur] = useState<FurLength>("short");
  const [persona, setPersona] = useState<Personality>("playful");
  const [dogName, setDogName] = useState("");
  const [username, setUsername] = useState("");
  const [scoreText, setScoreText] = useState("");
  const [target, setTarget] = useState(785);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const name = dogName.trim() || "ton teckel";
  const go = (s: Step) => {
    setError(null);
    setStep(s);
    sfx.pop();
  };

  const adopt = async (score: number | null) => {
    if (score !== null) {
      const err = validateScore(score, 990, 10);
      if (err) return setError(err);
    }
    setBusy(true);
    setError(null);
    const { error: rpcError } = await getSupabase().rpc("adopt", {
      p_username: username.trim().toLowerCase(),
      p_dog_name: dogName.trim(),
      p_coat: coat,
      p_fur: fur,
      p_personality: persona,
      p_toeic_score: score,
      p_target: target,
    });
    setBusy(false);
    if (rpcError) {
      sfx.error();
      setError(friendlyError(rpcError));
      if (/username/.test(rpcError.message)) setStep("username");
      return;
    }
    sfx.success();
    await refresh();
  };

  const usernameOk = /^[a-z0-9_]{3,20}$/.test(username.trim().toLowerCase());
  const preview = step === "persona" ? PERSONA_POSE[persona] : { pose: "stand" as Pose, expression: "happy" as Expression, look: [] };
  const speech: Record<Step, string> = {
    dog: "Bienvenue au refuge ! Choisis ma robe, mon poil… et surtout mon prénom 🐾",
    persona: `${PERSONALITIES[persona].emoji} ${PERSONALITIES[persona].blurb}`,
    username: `Wouf ! Moi c'est ${name}. Et toi, comment tes amis vont te trouver dans la Meute ?`,
    score: `Dernière question, facultative : tu connais ton score à un TOEIC blanc ? Sinon, ${name} s'adapte tout seul à ton niveau.`,
  };

  return (
    <div className="relative min-h-dvh place-wardrobe">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[1.1fr_1fr] lg:py-10">
        {/* Le panier du refuge */}
        <section className="relative flex flex-col justify-end overflow-hidden rounded-[2rem] border-4 border-[#efdcc4] bg-gradient-to-b from-[#fff4e6] to-[#f6dcc9] p-4 lg:min-h-[560px]">
          <div className="flex items-center justify-between">
            <p className="font-[family-name:var(--font-display)] text-xl font-bold">Refuge · Adoption</p>
            <button type="button" onClick={() => void signOut()} className="text-sm font-bold text-ink-soft underline">
              Se déconnecter
            </button>
          </div>
          <div className="relative mx-auto mt-6 w-full max-w-lg">
            <div className="absolute inset-x-[6%] bottom-[2%] h-[22%] rounded-[50%] bg-rose/80" aria-hidden="true" />
            <DachshundEngine
              coat={coat}
              fur={fur}
              accessories={preview.look}
              pose={preview.pose}
              expression={preview.expression}
              happiness={90}
              lookAtPointer
              className="relative w-full"
              title={`${name}, ${COATS[coat].label}, ${FUR_LABEL[fur].toLowerCase()}`}
            />
          </div>
          <div className="mt-2">
            <DialogueBox speaker={dogName.trim() || "Teckel"} text={speech[step]} />
          </div>
        </section>

        {/* Le formulaire d'adoption */}
        <section className="paper p-5 sm:p-7">
          <ol className="mb-5 flex gap-2" aria-label="Étapes">
            {STEPS.map((s, i) => (
              <li key={s} className={`h-2 flex-1 rounded-full ${STEPS.indexOf(step) >= i ? "bg-caramel-strong" : "bg-caramel-soft"}`}>
                <span className="sr-only">Étape {i + 1}</span>
              </li>
            ))}
          </ol>
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              {step === "dog" && (
                <>
                  <h1 className="text-2xl font-bold sm:text-3xl">Choisis ton teckel</h1>
                  <fieldset>
                    <legend className="mb-2 text-sm font-extrabold">Sa robe</legend>
                    <div className="grid grid-cols-3 gap-2">
                      {COAT_ORDER.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCoat(c)}
                          aria-pressed={coat === c}
                          className={`flex items-center gap-2 rounded-2xl border-2 px-2 py-2 text-left text-sm font-extrabold transition ${
                            coat === c ? "border-caramel-strong bg-caramel-soft" : "border-ink/10 bg-white/70 hover:bg-cream"
                          }`}
                        >
                          <span
                            className="h-7 w-7 shrink-0 rounded-full border-2 border-white shadow-pop-sm"
                            style={{
                              background: COATS[c].spots
                                ? `radial-gradient(circle at 35% 35%, ${COATS[c].spots} 0 18%, transparent 20%), ${COATS[c].body}`
                                : COATS[c].stripes
                                  ? `repeating-linear-gradient(60deg, ${COATS[c].body} 0 5px, ${COATS[c].stripes} 5px 7px)`
                                  : COATS[c].tan
                                    ? `linear-gradient(135deg, ${COATS[c].body} 60%, ${COATS[c].tan} 60%)`
                                    : COATS[c].body,
                            }}
                            aria-hidden="true"
                          />
                          {COATS[c].label}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className="mb-2 text-sm font-extrabold">Son poil</legend>
                    <div className="grid grid-cols-2 gap-2">
                      {(["short", "long"] as FurLength[]).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setFur(f)}
                          aria-pressed={fur === f}
                          className={`rounded-2xl border-2 px-3 py-2.5 font-extrabold ${
                            fur === f ? "border-caramel-strong bg-caramel-soft" : "border-ink/10 bg-white/70"
                          }`}
                        >
                          {f === "short" ? "✂️ " : "🪮 "}
                          {FUR_LABEL[f]}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <label className="block">
                    <span className="mb-1 block text-sm font-extrabold">Son prénom</span>
                    <input
                      value={dogName}
                      onChange={(e) => setDogName(e.target.value.slice(0, 20))}
                      placeholder="Ex. : Noisette, Biscuit, Saucisson…"
                      className="field"
                      maxLength={20}
                    />
                  </label>
                  <button type="button" disabled={!dogName.trim()} onClick={() => go("persona")} className="btn w-full bg-caramel-strong text-ink">
                    Continuer <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}

              {step === "persona" && (
                <>
                  <h2 className="text-2xl font-bold">Son caractère</h2>
                  <p className="text-sm font-bold text-ink-soft">Il personnalise ses répliques dans la maison et pendant les balades.</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {(Object.keys(PERSONALITIES) as Personality[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPersona(p)}
                        aria-pressed={persona === p}
                        className={`rounded-2xl border-2 p-3 text-left transition ${
                          persona === p ? "border-caramel-strong bg-caramel-soft" : "border-ink/10 bg-white/70 hover:bg-cream"
                        }`}
                      >
                        <span className="block text-lg font-black">
                          {PERSONALITIES[p].emoji} {PERSONALITIES[p].label}
                        </span>
                        <span className="block text-sm text-ink-soft">{PERSONALITIES[p].blurb}</span>
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => go("dog")} className="btn bg-white text-ink">
                      <ArrowLeft className="h-5 w-5" aria-hidden="true" /> Retour
                    </button>
                    <button type="button" onClick={() => go("username")} className="btn flex-1 bg-caramel-strong text-ink">
                      J&apos;adopte {name} <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}

              {step === "username" && (
                <>
                  <h2 className="text-2xl font-bold">Ton pseudo</h2>
                  <label className="block">
                    <span className="sr-only">Ton pseudo</span>
                    <input
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20))}
                      placeholder="ex. : lea_toeic"
                      className="field"
                      autoCapitalize="none"
                      autoCorrect="off"
                    />
                    <span className="mt-1 block text-xs text-ink-soft">
                      3 à 20 caractères : lettres minuscules, chiffres ou _. Tes amis l&apos;utilisent pour t&apos;ajouter.
                    </span>
                  </label>
                  {error && <p className="rounded-2xl bg-rose-soft px-3 py-2 text-sm font-bold text-rose-ink">{error}</p>}
                  <div className="flex gap-2">
                    <button type="button" onClick={() => go("persona")} className="btn bg-white text-ink">
                      <ArrowLeft className="h-5 w-5" aria-hidden="true" /> Retour
                    </button>
                    <button type="button" disabled={!usernameOk} onClick={() => go("score")} className="btn flex-1 bg-caramel-strong text-ink">
                      Continuer <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}

              {step === "score" && (
                <>
                  <h2 className="text-2xl font-bold">Ton niveau (facultatif)</h2>
                  <button type="button" disabled={busy} onClick={() => void adopt(null)} className="btn w-full bg-meadow-strong py-4 text-base text-ink">
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                    Je n&apos;ai pas encore fait de TOEIC · Démarrer en mode adaptatif
                  </button>
                  <div className="flex items-center gap-3 text-xs font-black uppercase tracking-wider text-ink-soft">
                    <span className="h-0.5 flex-1 bg-ink/10" /> ou <span className="h-0.5 flex-1 bg-ink/10" />
                  </div>
                  <label className="block">
                    <span className="mb-1 block text-sm font-extrabold">Mon dernier score au TOEIC blanc (sur 990)</span>
                    <input
                      inputMode="numeric"
                      value={scoreText}
                      onChange={(e) => setScoreText(e.target.value.replace(/\D/g, "").slice(0, 3))}
                      placeholder="ex. : 670"
                      className="field"
                    />
                  </label>
                  <fieldset>
                    <legend className="mb-2 text-sm font-extrabold">Mon objectif</legend>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                      {TARGET_OPTIONS.map((t) => (
                        <button
                          key={t.value}
                          type="button"
                          onClick={() => setTarget(t.value)}
                          aria-pressed={target === t.value}
                          title={t.note}
                          className={`rounded-2xl border-2 px-2 py-2 text-center font-black ${
                            target === t.value ? "border-caramel-strong bg-caramel-soft" : "border-ink/10 bg-white/70"
                          }`}
                        >
                          {t.value}
                        </button>
                      ))}
                    </div>
                    <p className="mt-1 text-xs text-ink-soft">{TARGET_OPTIONS.find((t) => t.value === target)?.note}</p>
                  </fieldset>
                  {error && <p className="rounded-2xl bg-rose-soft px-3 py-2 text-sm font-bold text-rose-ink">{error}</p>}
                  <div className="flex gap-2">
                    <button type="button" onClick={() => go("username")} className="btn bg-white text-ink">
                      <ArrowLeft className="h-5 w-5" aria-hidden="true" /> Retour
                    </button>
                    <button
                      type="button"
                      disabled={busy || !scoreText}
                      onClick={() => void adopt(Number(scoreText))}
                      className="btn flex-1 bg-caramel-strong text-ink"
                    >
                      {busy ? "Adoption en cours…" : "Valider mon score et adopter"}
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </section>
      </div>
    </div>
  );
}
