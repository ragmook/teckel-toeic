"use client";

import type { CSSProperties, ReactNode } from "react";

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const boxStyle = (b: Box, z = 1): CSSProperties => ({
  left: `${b.x}%`,
  top: `${b.y}%`,
  width: `${b.w}%`,
  height: `${b.h}%`,
  zIndex: z,
});

/**
 * Objet cliquable du décor : léger halo et étiquette flottante au survol
 * (toujours visible, en plus discret, sur écran tactile).
 */
export default function Hotspot({
  box,
  z = 1,
  label,
  hint,
  badge,
  onActivate,
  children,
  disabled = false,
}: {
  box: Box;
  z?: number;
  label: string;
  hint?: string;
  badge?: number | string | null;
  onActivate: () => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  // Près d'un bord de l'écran, l'étiquette s'aligne sur l'objet au lieu de déborder.
  const cx = box.x + box.w / 2;
  const edge = cx < 22 ? "left" : cx > 78 ? "right" : undefined;
  return (
    <button
      type="button"
      className="hotspot group absolute"
      style={boxStyle(box, z)}
      onClick={(e) => {
        e.stopPropagation();
        onActivate();
      }}
      disabled={disabled}
      aria-label={hint ? `${label} : ${hint}` : label}
    >
      <span className="hotspot-art block h-full w-full">{children}</span>
      <span
        data-edge={edge}
        className="hotspot-label pointer-events-none absolute bottom-full left-1/2 mb-1 whitespace-nowrap rounded-full bg-ink/85 px-3 py-1 text-xs font-black text-cream shadow-pop-sm"
      >
        {label}
        {hint && <span className="hotspot-hint ml-1 font-bold text-caramel">· {hint}</span>}
      </span>
      {badge ? (
        <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-terracotta-strong px-1.5 text-xs font-black text-white shadow-pop-sm">
          {badge}
        </span>
      ) : null}
    </button>
  );
}
