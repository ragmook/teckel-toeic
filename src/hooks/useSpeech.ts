"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Accent, Speaker } from "@/lib/types";

/**
 * Synthèse vocale (Web Speech API) pour simuler le Listening du TOEIC.
 * - Choix de voix natives anglaises (US / UK / AU) et du genre (homme / femme).
 * - Découpage en phrases pour éviter la coupure des longues annonces dans Chrome.
 * - Aucun accès à `window` pendant le rendu serveur.
 */

export interface SpokenLine {
  speaker: Speaker;
  accent: Accent;
  text: string;
  /** Identifiant de la personne qui parle (ex. "M-UK-Raj") : une voix par personne. */
  voiceKey?: string;
}

type Status = "idle" | "playing";

const EMPTY_VOICES: SpeechSynthesisVoice[] = [];

function speechSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance !== "undefined"
  );
}

let voicesCache: SpeechSynthesisVoice[] = EMPTY_VOICES;
let voicesSignature = "";

function readVoices(): SpeechSynthesisVoice[] {
  if (!speechSupported()) return EMPTY_VOICES;
  const list = window.speechSynthesis.getVoices();
  const signature = list.map((v) => v.voiceURI).join("|");
  if (signature !== voicesSignature) {
    voicesSignature = signature;
    voicesCache = list;
  }
  return voicesCache;
}

function subscribeVoices(callback: () => void) {
  if (!speechSupported()) return () => {};
  const synth = window.speechSynthesis;
  synth.addEventListener("voiceschanged", callback);
  return () => synth.removeEventListener("voiceschanged", callback);
}

const FEMALE_HINTS = [
  "female", "woman", "zira", "susan", "hazel", "samantha", "karen", "moira", "tessa",
  "victoria", "fiona", "serena", "kate", "libby", "sonia", "aria", "jenny", "emma", "ava",
  "allison", "natasha", "catherine", "heather", "linda", "michelle", "olivia", "amy",
  "joanna", "kendra", "kimberly", "salli", "nicole", "maisie", "clara",
  "google us english",
];
const MALE_HINTS = [
  "male", "david", "mark", "george", "daniel", "alex", "fred", "guy", "ryan", "william",
  "thomas", "arthur", "oliver", "james", "lee", "tom", "aaron", "brian", "christopher",
  "eric", "roger", "andrew", "matthew", "joey", "justin", "liam", "davis", "tony", "rishi",
];

function genderOf(v: SpeechSynthesisVoice): Speaker | null {
  const name = v.name.toLowerCase();
  if (FEMALE_HINTS.some((h) => new RegExp(`\\b${h}\\b`).test(name))) return "W";
  if (MALE_HINTS.some((h) => new RegExp(`\\b${h}\\b`).test(name))) return "M";
  return null;
}

function langFor(accent: Accent): string {
  return accent === "UK" ? "en-GB" : accent === "AU" ? "en-AU" : "en-US";
}

function quality(v: SpeechSynthesisVoice): number {
  const n = v.name.toLowerCase();
  let q = 0;
  if (n.includes("natural") || n.includes("neural")) q += 3;
  if (n.includes("online")) q += 1;
  if (n.includes("google")) q += 2;
  if (n.includes("enhanced") || n.includes("premium")) q += 2;
  return q;
}

interface VoicePick {
  voice: SpeechSynthesisVoice | null;
  pitch: number;
}

function assignVoices(lines: SpokenLine[], voices: SpeechSynthesisVoice[]): Map<string, VoicePick> {
  const english = voices.filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith("en"));
  const map = new Map<string, VoicePick>();
  const used = new Map<string, number>();
  for (const line of lines) {
    const key = line.voiceKey ?? `${line.speaker}-${line.accent}`;
    if (map.has(key)) continue;
    const wanted = langFor(line.accent).toLowerCase();
    let best: SpeechSynthesisVoice | null = null;
    let bestScore = -Infinity;
    for (const v of english) {
      const lang = v.lang.toLowerCase().replace("_", "-");
      const g = genderOf(v);
      let s = lang === wanted ? 10 : 2;
      s += g === line.speaker ? 6 : g === null ? 1 : -5;
      s += quality(v);
      s -= (used.get(v.voiceURI) ?? 0) * 7;
      if (s > bestScore) {
        bestScore = s;
        best = v;
      }
    }
    const reuse = best ? (used.get(best.voiceURI) ?? 0) : 0;
    if (best) used.set(best.voiceURI, reuse + 1);
    // Différencie les personnes qui partagent la même voix, ou un genre introuvable
    let pitch = [1, 0.82, 1.18][reuse % 3];
    const g = best ? genderOf(best) : null;
    if (g && g !== line.speaker) pitch = line.speaker === "M" ? 0.75 : 1.25;
    if (!best) pitch = line.speaker === "M" ? 0.85 : 1.15;
    map.set(key, { voice: best, pitch });
  }
  return map;
}

/** Découpe un long texte en phrases (sans couper après Mr. / Ms. / Dr.). */
function splitSentences(text: string): string[] {
  const raw = text.split(/(?<=[.!?])\s+(?=[A-Z"])/);
  const out: string[] = [];
  for (const chunk of raw) {
    const prev = out[out.length - 1];
    if (prev && /\b(Mr|Ms|Mrs|Dr|St)\.$/.test(prev)) out[out.length - 1] = `${prev} ${chunk}`;
    else out.push(chunk);
  }
  return out;
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function useSpeech() {
  const supported = useSyncExternalStore(
    () => () => {},
    speechSupported,
    () => false,
  );
  const voices = useSyncExternalStore(subscribeVoices, readVoices, () => EMPTY_VOICES);
  const [status, setStatus] = useState<Status>("idle");
  const tokenRef = useRef(0);
  const keepAlive = useRef<SpeechSynthesisUtterance[]>([]);

  const stop = useCallback(() => {
    tokenRef.current += 1;
    if (speechSupported()) window.speechSynthesis.cancel();
    keepAlive.current = [];
    setStatus("idle");
  }, []);

  /** Lit les lignes dans l'ordre. Résout `true` si la lecture est allée jusqu'au bout. */
  const play = useCallback(async (lines: SpokenLine[], rate: number): Promise<boolean> => {
    if (!speechSupported()) return false;
    const synth = window.speechSynthesis;
    synth.cancel();
    const token = ++tokenRef.current;
    setStatus("playing");
    const assignment = assignVoices(lines, readVoices());

    for (const line of lines) {
      const key = line.voiceKey ?? `${line.speaker}-${line.accent}`;
      const pick = assignment.get(key) ?? { voice: null, pitch: 1 };
      for (const sentence of splitSentences(line.text)) {
        if (token !== tokenRef.current) return false;
        await new Promise<void>((resolve) => {
          const u = new SpeechSynthesisUtterance(sentence);
          if (pick.voice) {
            u.voice = pick.voice;
            u.lang = pick.voice.lang;
          } else {
            u.lang = langFor(line.accent);
          }
          u.rate = rate;
          u.pitch = pick.pitch;
          let finished = false;
          const words = sentence.split(/\s+/).length;
          const guard = setTimeout(() => finish(), (words / (2.4 * rate)) * 1000 + 4000);
          function finish() {
            if (finished) return;
            finished = true;
            clearTimeout(guard);
            resolve();
          }
          u.onend = finish;
          u.onerror = finish;
          keepAlive.current.push(u); // évite un bug de Chrome (utterance supprimée trop tôt)
          synth.speak(u);
        });
        await sleep(160);
      }
      if (token !== tokenRef.current) return false;
      await sleep(420);
    }
    if (token !== tokenRef.current) return false;
    keepAlive.current = [];
    setStatus("idle");
    return true;
  }, []);

  useEffect(() => {
    const tokens = tokenRef;
    return () => {
      tokens.current += 1;
      if (speechSupported()) window.speechSynthesis.cancel();
    };
  }, []);

  return { supported, voiceCount: voices.length, status, play, stop };
}
