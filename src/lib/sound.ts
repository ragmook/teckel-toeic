"use client";

import { useSyncExternalStore } from "react";

/**
 * Petits bruitages doux synthétisés avec la Web Audio API (aucun fichier audio).
 * Désactivables depuis le HUD ; le choix est mémorisé dans le navigateur.
 */

const KEY = "teckel-toeic:sound:v1";
const listeners = new Set<() => void>();
let enabled: boolean | null = null;
let ctx: AudioContext | null = null;

function read(): boolean {
  if (enabled === null) {
    try {
      enabled = localStorage.getItem(KEY) !== "off";
    } catch {
      enabled = true;
    }
  }
  return enabled;
}

export function setSoundEnabled(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {}
  listeners.forEach((l) => l());
}

export function useSoundEnabled(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => false,
  );
}

function audio(): AudioContext | null {
  if (typeof window === "undefined" || !read()) return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, opts: { type?: OscillatorType; gain?: number; slide?: number; delay?: number } = {}) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + (opts.delay ?? 0);
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(freq, t0);
  if (opts.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * opts.slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(opts.gain ?? 0.05, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  /** Bip de la bulle de dialogue (façon « animalese »). */
  blip(char: string) {
    if (!/[a-zà-ÿ0-9]/i.test(char)) return;
    const base = 520 + ((char.toLowerCase().charCodeAt(0) * 37) % 260);
    tone(base, 0.05, { type: "triangle", gain: 0.035 });
  },
  pop() {
    tone(660, 0.08, { type: "sine", gain: 0.05, slide: 1.6 });
  },
  open() {
    tone(440, 0.09, { type: "triangle", gain: 0.045, slide: 1.5 });
    tone(660, 0.1, { type: "triangle", gain: 0.04, slide: 1.3, delay: 0.07 });
  },
  bark() {
    tone(330, 0.12, { type: "sawtooth", gain: 0.03, slide: 0.55 });
    tone(300, 0.12, { type: "sawtooth", gain: 0.03, slide: 0.5, delay: 0.16 });
  },
  crunch() {
    for (let i = 0; i < 4; i++) tone(180 + Math.random() * 120, 0.05, { type: "square", gain: 0.02, delay: i * 0.12 });
  },
  heart() {
    tone(880, 0.12, { type: "sine", gain: 0.03, slide: 1.25 });
  },
  success() {
    [523, 659, 784].forEach((f, i) => tone(f, 0.16, { type: "triangle", gain: 0.045, delay: i * 0.09 }));
  },
  error() {
    tone(300, 0.18, { type: "triangle", gain: 0.04, slide: 0.7 });
  },
  throwBall() {
    tone(500, 0.18, { type: "sine", gain: 0.04, slide: 2 });
  },
};
