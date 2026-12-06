"use client";

import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import HUD from "./HUD";
import { sfx } from "@/lib/sound";

export type PanelPlace = "desk" | "wardrobe" | "park" | "ring" | "garden";

const BACKDROP: Record<PanelPlace, string> = {
  desk: "place-desk",
  wardrobe: "place-wardrobe",
  park: "place-park",
  ring: "place-ring",
  garden: "place-garden",
};

/**
 * Écran plein cadre « dans le monde » : on est penché sur le bureau d'étude,
 * devant l'armoire, au parc ou sur le ring. Retour par le panneau en bois.
 */
export default function WorldPanel({
  place,
  title,
  back = { href: "/", label: "Maison" },
  children,
  hud = true,
}: {
  place: PanelPlace;
  title: string;
  back?: { href: string; label: string };
  children: ReactNode;
  hud?: boolean;
}) {
  const router = useRouter();
  return (
    <div className={`relative min-h-dvh ${BACKDROP[place]}`}>
      {hud && <HUD />}
      <motion.main
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        className="relative mx-auto max-w-6xl px-3 pb-12 pt-16 sm:px-5 sm:pt-20"
      >
        <div className="mb-4 flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              sfx.pop();
              router.push(back.href);
            }}
            className="signpost"
            aria-label={`Retour : ${back.label}`}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {back.label}
          </button>
          <h1 className="place-title font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">{title}</h1>
        </div>
        {children}
      </motion.main>
    </div>
  );
}
