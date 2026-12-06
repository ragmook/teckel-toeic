"use client";

import { motion } from "framer-motion";
import { MailCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import DachshundEngine from "./DachshundEngine";
import { getSupabase } from "@/lib/supabase";

const NOTES = [
  "🍪 Une bonne réponse = une croquette pour ton teckel",
  "🦴 Chaque erreur est enterrée au jardin, puis déterrée le lendemain",
  "🌳 Ta meute se promène au parc, avec des « Wouf de rappel »",
  "🥊 Duels sur les mêmes 10 questions, ou arène en direct",
];

function translateAuthError(message: string): string {
  if (/invalid login credentials/i.test(message)) return "E-mail ou mot de passe incorrect.";
  if (/email not confirmed/i.test(message)) return "Confirme d'abord ton adresse e-mail (regarde dans ta boîte de réception).";
  if (/already registered/i.test(message)) return "Un compte existe déjà avec cet e-mail : connecte-toi.";
  if (/password should be at least/i.test(message)) return "Le mot de passe doit faire au moins 6 caractères.";
  if (/rate limit/i.test(message)) return "Trop de tentatives, réessaie dans quelques minutes.";
  if (/valid email|invalid format/i.test(message)) return "Cette adresse e-mail n'est pas valide.";
  return "La connexion a échoué. Réessaie dans un instant.";
}

export default function AuthScreen() {
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const sb = getSupabase();
    try {
      if (mode === "signup") {
        const { data, error: err } = await sb.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}${window.location.pathname}${window.location.search}`,
          },
        });
        if (err) throw err;
        if (!data.session) setSentTo(email.trim());
      } else {
        const { error: err } = await sb.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (err) throw err;
      }
    } catch (err) {
      setError(translateAuthError(err instanceof Error ? err.message : String(err)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative min-h-dvh overflow-hidden place-wardrobe">
      {/* Le refuge : sol en parquet, teckels qui attendent leur humain */}
      <div
        className="absolute inset-x-0 bottom-0 h-[34%]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent 0 70px, rgb(120 70 30 / 0.16) 70px 72px), linear-gradient(#e7b98a, #d59c68)",
        }}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-[6%] flex justify-around" aria-hidden="true">
        <motion.div
          className="w-[30%] max-w-72"
          animate={{ x: [0, 40, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        >
          <DachshundEngine
            coat="dapple"
            accessories={["hachimaki"]}
            pose="walk"
            expression="happy"
            happiness={90}
            lookAtPointer
            className="w-full"
          />
        </motion.div>
        <div className="hidden w-[24%] max-w-60 sm:block">
          <DachshundEngine
            coat="black_tan"
            fur="long"
            accessories={["round_glasses"]}
            pose="sit"
            expression="happy"
            happiness={70}
            lookAtPointer
            flip
            className="w-full"
          />
        </div>
      </div>

      <div className="relative mx-auto grid min-h-dvh max-w-6xl items-start gap-6 px-4 py-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <section className="lg:pb-40">
          <p className="mb-2 inline-flex -rotate-2 rounded-full bg-meadow px-3 py-1 text-xs font-black uppercase tracking-wider text-meadow-ink">
            TOEIC Listening & Reading
          </p>
          <h1 className="text-5xl font-bold leading-tight sm:text-6xl">
            Teckel TOEIC <span aria-hidden="true">🐾</span>
          </h1>
          <p className="mt-3 max-w-xl text-lg font-bold text-ink-soft">
            Adopte un teckel, révise le TOEIC pour le nourrir, et entraîne-toi avec tes amis.
          </p>
          <ul className="paper mt-5 max-w-lg -rotate-1 space-y-1.5 p-4 text-sm font-bold">
            {NOTES.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>

        <section className="paper relative mb-40 rotate-1 p-6 sm:p-8 lg:mb-0" aria-labelledby="auth-title">
          <span
            className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 rounded-sm bg-rose/80"
            aria-hidden="true"
          />
          {sentTo ? (
            <div className="space-y-3 text-center">
              <MailCheck className="mx-auto h-12 w-12 text-meadow-ink" aria-hidden="true" />
              <h2 id="auth-title" className="text-2xl font-black">
                Vérifie ta boîte mail
              </h2>
              <p className="text-ink-soft">
                Un lien de confirmation vient d&apos;être envoyé à <strong>{sentTo}</strong>. Clique dessus, puis reviens te
                connecter ici : ton teckel t&apos;attend !
              </p>
              <button
                type="button"
                className="btn bg-caramel-strong text-ink"
                onClick={() => {
                  setSentTo(null);
                  setMode("login");
                }}
              >
                J&apos;ai confirmé, je me connecte
              </button>
            </div>
          ) : (
            <>
              <div role="tablist" className="mb-5 grid grid-cols-2 rounded-full bg-caramel-soft p-1">
                {(
                  [
                    ["signup", "Adopter un teckel"],
                    ["login", "J'ai déjà un compte"],
                  ] as const
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={mode === m}
                    onClick={() => {
                      setMode(m);
                      setError(null);
                    }}
                    className={`rounded-full px-3 py-2 text-sm font-extrabold ${
                      mode === m ? "bg-white text-caramel-ink shadow-pop-sm" : "text-ink-soft"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <h2 id="auth-title" className="text-2xl font-black">
                {mode === "signup" ? "Certificat d'adoption" : "Bon retour !"}
              </h2>
              <form onSubmit={submit} className="mt-4 space-y-3">
                <label className="block">
                  <span className="mb-1 block text-sm font-extrabold">E-mail</span>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="field"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-extrabold">Mot de passe</span>
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="field"
                  />
                  {mode === "signup" && <span className="mt-1 block text-xs text-ink-soft">6 caractères minimum.</span>}
                </label>
                {error && (
                  <p className="rounded-2xl bg-rose-soft px-3 py-2 text-sm font-bold text-rose-ink" role="alert">
                    {error}
                  </p>
                )}
                <button type="submit" disabled={busy} className="btn w-full bg-caramel-strong text-ink">
                  {busy ? "Un instant…" : mode === "signup" ? "Créer mon compte" : "Me connecter"}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
