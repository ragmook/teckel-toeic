"use client";

import type { SpeechRate } from "@/lib/prefs";

export const RATES: { value: SpeechRate; label: string }[] = [
  { value: 0.85, label: "0.85x" },
  { value: 1, label: "1.0x" },
  { value: 1.15, label: "1.15x" },
];

export function RatePicker({
  rate,
  onChange,
  compact = false,
}: {
  rate: SpeechRate;
  onChange: (r: SpeechRate) => void;
  compact?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label="Vitesse de la voix" className="inline-flex rounded-full bg-caramel-soft p-1">
      {RATES.map((r) => (
        <button
          key={r.value}
          type="button"
          role="radio"
          aria-checked={rate === r.value}
          onClick={() => onChange(r.value)}
          className={`rounded-full font-extrabold transition ${compact ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-sm"} ${
            rate === r.value ? "bg-white text-caramel-ink shadow-pop-sm" : "text-ink-soft hover:text-ink"
          }`}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}
