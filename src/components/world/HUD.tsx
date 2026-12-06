"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Flame, Heart, LogOut, Settings2, Star, Utensils, Volume2, VolumeX } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useReadyApp } from "../AppProvider";
import { useToday } from "@/hooks/useLocalStorage";
import { useNow } from "@/hooks/useNow";
import { GRADES, gradeIndex, happinessNow, hungerNow, liveStreak } from "@/lib/game";
import { setSoundEnabled, sfx, useSoundEnabled } from "@/lib/sound";

function Gauge({ icon, label, value, color }: { icon: ReactNode; label: string; value: number; color: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="hud-pill flex items-center gap-1.5 px-2.5 py-1.5" title={`${label} : ${v}/100`}>
      {icon}
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={v}
        className="h-2.5 w-12 overflow-hidden rounded-full bg-ink/10 sm:w-16"
      >
        <motion.div className="h-full rounded-full" style={{ background: color }} animate={{ width: `${v}%` }} transition={{ duration: 0.6 }} />
      </div>
    </div>
  );
}

/**
 * HUD minimaliste de jeu vidéo : Faim, Bonheur, Série, puis croquettes et XP.
 * Les valeurs live (caresses en cours) peuvent être passées en props.
 */
export default function HUD({ hunger, happiness }: { hunger?: number; happiness?: number }) {
  const { profile, dog, signOut } = useReadyApp();
  const now = useNow();
  const today = useToday();
  const sound = useSoundEnabled();
  const [menu, setMenu] = useState(false);
  const h = hunger ?? (now ? hungerNow(dog, now) : dog.hunger);
  const j = happiness ?? (now ? happinessNow(dog, now) : dog.happiness);
  const streak = liveStreak(profile, today);
  const grade = GRADES[gradeIndex(profile.xp, profile.est_score)];

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-start justify-between gap-2 p-2 sm:p-3">
      <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
        <Gauge icon={<Utensils className="h-4 w-4 text-caramel-ink" aria-hidden="true" />} label="Faim (ventre plein à 100)" value={h} color="#dc9d63" />
        <Gauge icon={<Heart className="h-4 w-4 text-rose-ink" aria-hidden="true" />} label="Bonheur" value={j} color="#ff9db6" />
        <div className="hud-pill flex items-center gap-1 px-2.5 py-1.5 font-black" title="Jours de révision d'affilée">
          <Flame className={`h-4 w-4 ${streak ? "text-terracotta-strong" : "text-ink-soft"}`} aria-hidden="true" />
          <span className="tabular-nums">{streak}</span>
          <span className="sr-only">jours d&apos;affilée</span>
        </div>
      </div>
      <div className="pointer-events-auto relative flex items-center gap-1.5">
        <div className="hud-pill flex items-center gap-1 px-2.5 py-1.5 font-black tabular-nums" title="Croquettes">
          {profile.kibbles} <span aria-label="croquettes">🍪</span>
        </div>
        <div className="hud-pill hidden items-center gap-1 px-2.5 py-1.5 font-black tabular-nums sm:flex" title={grade.label}>
          <Star className="h-4 w-4 text-lavender-ink" aria-hidden="true" />
          {profile.xp} <span className="text-xs font-extrabold text-ink-soft">XP</span>
          <span aria-hidden="true">{grade.emoji}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setSoundEnabled(!sound);
            if (!sound) setTimeout(() => sfx.pop(), 30);
          }}
          className="hud-pill flex h-9 w-9 items-center justify-center"
          aria-label={sound ? "Couper les bruitages" : "Activer les bruitages"}
          aria-pressed={sound}
        >
          {sound ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
        </button>
        <button
          type="button"
          onClick={() => setMenu((m) => !m)}
          className="hud-pill flex h-9 w-9 items-center justify-center"
          aria-label="Options"
          aria-expanded={menu}
        >
          <Settings2 className="h-4 w-4" aria-hidden="true" />
        </button>
        <AnimatePresence>
          {menu && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              className="paper absolute right-0 top-11 w-60 space-y-2 p-3 text-sm"
            >
              <p className="font-black">
                {grade.emoji} {grade.label}
              </p>
              <p className="text-ink-soft">
                @{profile.username} · {profile.xp} XP · niveau estimé ~{profile.est_score}
              </p>
              <button
                type="button"
                onClick={() => void signOut()}
                className="btn w-full bg-white py-2 text-sm text-ink"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" /> Se déconnecter
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
