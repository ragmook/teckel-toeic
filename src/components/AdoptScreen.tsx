"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { useState } from "react";
import { useApp } from "./AppProvider";
import Dachshund from "./Dachshund";
import { DogBubble } from "./ui";
import { COATS, friendlyError, type Coat } from "@/lib/game";
import { TARGET_OPTIONS, validateScore } from "@/lib/levels";
import { getSupabase } from "@/lib/supabase";

type Step = "dog" | "username" | "score";

const COAT_ORDER: Coat[] = ["black_tan", "chocolate", "dapple", "long_hair"];

export default function AdoptScreen() {
  const { refresh, signOut } = useApp();
  const [step, setStep] = useState<Step>("dog");
  const [coat, setCoat] = useState<Coat>("black_tan");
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
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const adopt = async (score: number | null) => {
    if (score !== null) {
      const err = validateScore(score, 990, 10);
      if (err) {
        setError(err);
        return;
      }
    }
    setBusy(true);
    setError(null);
    const { error: rpcError } = await getSupabase().rpc("adopt", {
      p_username: username.trim().toLowerCase(),
      p_dog_name: dogName.trim(),
      p_coat: coat,
      p_toeic_score: score,
      p_target: target,
    });
    setBusy(false);
    if (rpcError) {
      setError(friendlyError(rpcError));
      if (/username/.test(rpcError.message)) go("username");
      return;
    }
    await refresh();
  };

  const usernameOk = /^[a-z0-9_]{3,20}$/.test(username.trim().toLowerCase());

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-4 flex items-center justify-between">
        <p className="font-[family-name:var(--font-display)] text-xl font-bold">Teckel TOEIC · Adoption</p>
        <button type="button" onClick={() => void signOut()} className="text-sm font-bold text-ink-soft underline">
          Se déconnecter
        </button>
      </div>
      <ol className="mb-6 flex gap-2" aria-label="Étapes">
        {(["dog", "username", "score"] as Step[]).map((s, i) => (
          <li
            key={s}
            className={`h-2 flex-1 rounded-full ${["dog", "username", "score"].indexOf(step) >= i ? "bg-caramel-strong" : "bg-caramel-soft"}`}
          >
            <span className="sr-only">Étape {i + 1}</span>
          </li>
        ))}
      </ol>

      <AnimatePresence mode="wait">
        <motion.section
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="card space-y-5 p-6 sm:p-8"
        >
          {step === "dog" && (
            <>
              <h1 className="text-2xl font-black sm:text-3xl">Choisis ton teckel</h1>
              <div className="rounded-3xl bg-gradient-to-b from-meadow-soft to-cream p-4">
                <Dachshund coat={coat} mood="happy" className="mx-auto w-full max-w-md" />
              </div>
              <fieldset>
                <legend className="mb-2 text-sm font-extrabold">Sa robe</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {COAT_ORDER.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCoat(c)}
                      aria-pressed={coat === c}
                      className={`rounded-2xl border-2 p-2 text-sm font-extrabold transition ${
                        coat === c ? "border-caramel-strong bg-caramel-soft" : "border-ink/10 bg-white hover:bg-cream"
                      }`}
                    >
                      <Dachshund coat={c} mood="idle" className="w-full" />
                      {COATS[c].label}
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
              <button
                type="button"
                disabled={!dogName.trim()}
                onClick={() => go("username")}
                className="btn w-full bg-caramel-strong text-ink"
              >
                J&apos;adopte {dogName.trim() || "ce teckel"} <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          )}

          {step === "username" && (
            <>
              <DogBubble
                coat={coat}
                mood="excited"
                message={`Wouf ! Moi c'est ${name}. Et toi, comment tes amis vont te trouver dans la Meute ?`}
              />
              <label className="block">
                <span className="mb-1 block text-sm font-extrabold">Ton pseudo</span>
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
                <button type="button" onClick={() => go("dog")} className="btn bg-white text-ink">
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                  Retour
                </button>
                <button
                  type="button"
                  disabled={!usernameOk}
                  onClick={() => go("score")}
                  className="btn flex-1 bg-caramel-strong text-ink"
                >
                  Continuer <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </>
          )}

          {step === "score" && (
            <>
              <DogBubble
                coat={coat}
                mood="thinking"
                message={`Dernière question, et elle est facultative : tu connais ton score à un TOEIC blanc ? Sinon, ${name} s'adapte tout seul à ton niveau au fil des balades.`}
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => void adopt(null)}
                className="btn w-full bg-meadow-strong py-4 text-base text-ink"
              >
                <Sparkles className="h-5 w-5" aria-hidden="true" />
                Je n&apos;ai pas encore fait de TOEIC · Commencer en mode adaptatif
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
                <div className="grid gap-2 sm:grid-cols-5">
                  {TARGET_OPTIONS.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setTarget(t.value)}
                      aria-pressed={target === t.value}
                      title={t.note}
                      className={`rounded-2xl border-2 px-2 py-2 text-center font-black ${
                        target === t.value ? "border-caramel-strong bg-caramel-soft" : "border-ink/10 bg-white"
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
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                  Retour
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
        </motion.section>
      </AnimatePresence>
    </div>
  );
}
