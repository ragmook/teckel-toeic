"use client";

import { motion } from "framer-motion";
import { Dumbbell, Flame, Home, LogOut, Shirt, Swords, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import AdoptScreen from "./AdoptScreen";
import { useApp } from "./AppProvider";
import AuthScreen from "./AuthScreen";
import Dachshund from "./Dachshund";
import { Kibbles } from "./ui";
import { GRADES, gradeIndex, liveStreak } from "@/lib/game";
import { useToday } from "@/hooks/useLocalStorage";

const NAV = [
  { href: "/", label: "Maison", icon: Home },
  { href: "/balade", label: "Balade", icon: Dumbbell },
  { href: "/meute", label: "Meute", icon: Users },
  { href: "/duels", label: "Duels", icon: Swords },
  { href: "/dressing", label: "Dressing", icon: Shirt },
] as const;

function Splash() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3">
      <motion.div animate={{ x: [-30, 30, -30] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}>
        <Dachshund coat="black_tan" mood="happy" className="w-40" />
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
 * sinon la connexion ou l'adoption.
 */
export function Gate({ children, wide = false }: { children: () => ReactNode; wide?: boolean }) {
  const { status } = useApp();
  if (status === "loading") return <Splash />;
  if (status === "misconfigured") return <Misconfigured />;
  if (status === "signedOut") return <AuthScreen />;
  if (status === "noProfile") return <AdoptScreen />;
  return <AppFrame wide={wide}>{children()}</AppFrame>;
}

function AppFrame({ children, wide }: { children: ReactNode; wide: boolean }) {
  const { profile, dog, inbox, signOut } = useApp();
  const pathname = usePathname();
  const today = useToday();
  if (!profile || !dog) return null;
  const streak = liveStreak(profile, today);
  const grade = GRADES[gradeIndex(profile.xp, profile.est_score)];
  const badge = (href: string) =>
    href === "/meute" ? inbox.friendRequests + inbox.barks.length : href === "/duels" ? inbox.pendingBattles : 0;

  return (
    <div className="min-h-dvh pb-24 md:pb-8">
      <header className="sticky top-0 z-30 border-b-2 border-ink/5 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
          <Link href="/" className="flex items-center gap-2" aria-label="Accueil Teckel TOEIC">
            <span className="w-14">
              <Dachshund coat={dog.coat_type} mood="idle" accessories={dog.equipped_accessories} className="w-full" />
            </span>
            <span className="hidden font-[family-name:var(--font-display)] text-lg font-bold sm:inline">Teckel TOEIC</span>
          </Link>
          <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Navigation principale">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              const n = badge(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-extrabold transition ${
                    active ? "bg-caramel text-caramel-ink" : "text-ink-soft hover:bg-caramel-soft"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                  {n > 0 && (
                    <span className="ml-0.5 rounded-full bg-terracotta-strong px-1.5 text-[11px] text-white">{n}</span>
                  )}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-2 text-sm">
            <span className="hidden rounded-full bg-lavender-soft px-3 py-1.5 font-extrabold text-lavender-ink lg:inline">
              {grade.emoji} {grade.label}
            </span>
            <span
              className={`flex items-center gap-1 rounded-full px-3 py-1.5 font-black ${
                streak > 0 ? "bg-terracotta-soft text-terracotta-ink" : "bg-white text-ink-soft"
              }`}
              title="Jours de révision d'affilée"
            >
              <Flame className="h-4 w-4" aria-hidden="true" />
              {streak}
              <span className="sr-only">jours d&apos;affilée</span>
            </span>
            <span className="rounded-full bg-caramel-soft px-3 py-1.5 text-caramel-ink">
              <Kibbles n={profile.kibbles} />
            </span>
            <button
              type="button"
              onClick={() => void signOut()}
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-white hover:text-ink"
              aria-label="Se déconnecter"
              title="Se déconnecter"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className={`mx-auto px-4 pt-5 ${wide ? "max-w-6xl" : "max-w-5xl"}`}>{children}</main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink/5 bg-white/95 backdrop-blur md:hidden"
        aria-label="Navigation principale"
      >
        <ul className="mx-auto grid max-w-md grid-cols-5">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            const n = badge(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`relative flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-extrabold ${
                    active ? "text-caramel-ink" : "text-ink-soft"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  <span className={`rounded-full px-3 py-1 ${active ? "bg-caramel" : ""}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  {label}
                  {n > 0 && (
                    <span className="absolute right-3 top-1.5 rounded-full bg-terracotta-strong px-1.5 text-[10px] text-white">
                      {n}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
