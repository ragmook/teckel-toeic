"use client";

import type { CSSProperties } from "react";
import { THEMES, type RoomTheme } from "@/lib/game";
import type { SceneLayout } from "./layouts";

const WALLPAPER: Record<RoomTheme, (c: string) => string> = {
  cosy: (c) => `repeating-linear-gradient(90deg, transparent 0 38px, ${c} 38px 44px)`,
  garden: (c) => `radial-gradient(circle at 12px 12px, ${c} 3px, transparent 3.5px)`,
  park: (c) => `radial-gradient(ellipse 22px 10px at 30px 20px, ${c} 98%, transparent 100%)`,
  annecy: (c) => `repeating-linear-gradient(135deg, transparent 0 22px, ${c} 22px 24px)`,
};

/** Murs, sol, tapis et jardin, selon le décor et la disposition de l'écran. */
export default function RoomBackdrop({ layout: L, theme: themeId, night }: { layout: SceneLayout; theme: RoomTheme; night: boolean }) {
  const t = THEMES[themeId];
  const indoorRight = L.gardenX ?? 100;
  const indoorBottom = L.gardenY ?? 100;
  const grassFloor = themeId === "park";

  const wall: CSSProperties = {
    left: 0,
    top: 0,
    width: `${indoorRight}%`,
    height: `${L.wallBottom}%`,
    backgroundColor: t.wall[0],
    backgroundImage: `${WALLPAPER[themeId]("rgb(255 255 255 / 0.35)")}, linear-gradient(${t.wall[0]}, ${t.wall[1]})`,
    backgroundSize: themeId === "garden" ? "24px 24px, auto" : themeId === "park" ? "60px 40px, auto" : "auto",
  };
  const floor: CSSProperties = {
    left: 0,
    top: `${L.wallBottom}%`,
    width: `${indoorRight}%`,
    height: `${indoorBottom - L.wallBottom}%`,
    backgroundImage: grassFloor
      ? `radial-gradient(circle at 10px 10px, rgb(255 255 255 / 0.25) 2px, transparent 2.5px), linear-gradient(${t.floor[0]}, ${t.floor[1]})`
      : `repeating-linear-gradient(90deg, transparent 0 70px, rgb(120 70 30 / 0.16) 70px 72px), repeating-linear-gradient(0deg, transparent 0 34px, rgb(120 70 30 / 0.1) 34px 35px), linear-gradient(${t.floor[0]}, ${t.floor[1]})`,
    backgroundSize: grassFloor ? "20px 20px, auto" : "auto",
  };

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {/* Jardin (à droite en paysage, en bas en portrait) */}
      {L.gardenX !== null ? (
        <div className="absolute inset-y-0 right-0" style={{ left: `${L.gardenX}%` }}>
          <div
            className="absolute inset-x-0 top-0"
            style={{ height: `${L.wallBottom + 4}%`, background: night ? "linear-gradient(#3b3f7a, #8a7fb8)" : "linear-gradient(#bfe3ff, #f3fbff)" }}
          />
          <div
            className="absolute inset-x-0 bottom-0"
            style={{ top: `${L.wallBottom}%`, background: `linear-gradient(${t.outside[0]}, ${t.outside[1]})` }}
          />
          <Fence top={`${L.wallBottom - 8}%`} height="9%" />
        </div>
      ) : (
        <div className="absolute inset-x-0 bottom-0" style={{ top: `${L.gardenY}%`, background: `linear-gradient(${t.outside[0]}, ${t.outside[1]})` }}>
          <div className="absolute inset-x-0 top-0 h-3 bg-[#c98f5e]" />
          <div className="absolute inset-x-0 top-3 h-1.5 bg-[#a87a55]/60" />
        </div>
      )}

      <div className="absolute" style={wall} />
      <div className="absolute" style={floor} />
      {/* Plinthe */}
      <div className="absolute h-[1.4%] min-h-2 bg-[#fffdf9]" style={{ left: 0, top: `${L.wallBottom - 0.7}%`, width: `${indoorRight}%` }} />
      {/* Tapis */}
      <div
        className="absolute rounded-[50%]"
        style={{
          left: `${L.rug.x}%`,
          top: `${L.rug.y}%`,
          width: `${L.rug.w}%`,
          height: `${L.rug.h}%`,
          background: `radial-gradient(ellipse at center, ${t.accent}55 0 55%, ${t.accent}33 56% 70%, ${t.accent}55 71%)`,
        }}
      />
      {/* Encadrement de la porte-fenêtre */}
      {L.gardenX !== null && (
        <>
          <div className="absolute inset-y-0 w-[1.6%] bg-[#d9a676] shadow-[4px_0_0_rgb(74_59_51/0.08)]" style={{ left: `${L.gardenX - 0.8}%` }} />
          <div className="absolute top-0 h-[3%] bg-[#d9a676]" style={{ left: `${L.gardenX}%`, right: 0 }} />
        </>
      )}
      {night && <div className="pointer-events-none absolute inset-0 bg-[#2c2f6b]/20" />}
    </div>
  );
}

function Fence({ top, height }: { top: string; height: string }) {
  return (
    <div className="absolute inset-x-0" style={{ top, height }}>
      <div
        className="h-full w-full"
        style={{
          backgroundImage:
            "linear-gradient(#f6e2c8, #f6e2c8), linear-gradient(#f6e2c8, #f6e2c8), repeating-linear-gradient(90deg, #fbeedd 0 14px, transparent 14px 26px)",
          backgroundSize: "100% 12%, 100% 12%, auto",
          backgroundPosition: "0 28%, 0 72%, 0 0",
          backgroundRepeat: "no-repeat, no-repeat, repeat",
        }}
      />
    </div>
  );
}
