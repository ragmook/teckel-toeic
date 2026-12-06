"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import AdoptScreen from "./AdoptScreen";
import { useApp } from "./AppProvider";
import AuthScreen from "./AuthScreen";
import Dachshund from "./Dachshund";

function Splash() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3">
      <motion.div animate={{ x: [-30, 30, -30] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}>
        <Dachshund coat="black_tan" mood="excited" className="w-40" />
      </motion.div>
      <p className="font-bold text-ink-soft">Ton teckel arrive en trottinant…</p>
    </div>
  );
}

function Misconfigured() {
  return (
    <div className="mx-auto max-w-lg p-8 text-center">
      <p className="text-lg font-black">Supabase n&apos;est pas configuré.</p>
      <p className="mt-2 text-ink-soft">
        Ajoute NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY dans .env.local (ou dans les variables
        d&apos;environnement Vercel).
      </p>
    </div>
  );
}

/**
 * Affiche l'écran demandé seulement quand le teckel est adopté ;
 * sinon la connexion ou l'adoption. Pas de barre de navigation :
 * tout passe par les objets du décor.
 */
export function Gate({ children }: { children: () => ReactNode }) {
  const { status } = useApp();
  if (status === "loading") return <Splash />;
  if (status === "misconfigured") return <Misconfigured />;
  if (status === "signedOut") return <AuthScreen />;
  if (status === "noProfile") return <AdoptScreen />;
  return <>{children()}</>;
}
