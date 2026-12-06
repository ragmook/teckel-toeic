"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Heart, Utensils, Zap } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useReadyApp } from "./AppProvider";
import Dachshund, { type DogMood } from "./Dachshund";
import { DogBubble, Meter } from "./ui";
import { friendlyError, happinessNow, hungerNow, isNapping, studiedToday } from "@/lib/game";
import { getSupabase } from "@/lib/supabase";
import { tickNow, useNow } from "@/hooks/useNow";
import { useToday } from "@/hooks/useLocalStorage";

const HOME_X = 50;
const BOWL_X = 80;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface FloatingHeart {
  id: number;
  x: number;
  y: number;
}

/**
 * La pièce de vie du teckel, façon Nintendogs :
 * caresses à la souris ou au doigt, balle de tennis, gamelle, sieste.
 */
export default function DachshundRoom({ greeting }: { greeting: string }) {
  const { profile, dog, userId, patchDog, patchProfile } = useReadyApp();
  const now = useNow();
  const today = useToday();
  const napping = isNapping(profile, today);
  const hunger = now ? hungerNow(dog, now) : dog.hunger;
  const baseHappiness = now ? happinessNow(dog, now) : dog.happiness;

  const [x, setX] = useState(HOME_X);
  const [facingLeft, setFacingLeft] = useState(false);
  const [action, setAction] = useState<"none" | "petting" | "running" | "eating" | "fetching">("none");
  const [ball, setBall] = useState<{ x: number; flying: boolean } | null>(null);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [bonus, setBonus] = useState(0);
  const [message, setMessage] = useState(greeting);
  const [bowlFull, setBowlFull] = useState(false);
  const [busy, setBusy] = useState(false);

  const roomRef = useRef<HTMLDivElement>(null);
  const dogRef = useRef<HTMLDivElement>(null);
  const strokeRef = useRef({ dist: 0, lastX: 0, lastY: 0, has: false });
  const petTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heartId = useRef(0);
  const pendingBonus = useRef(0);

  const happiness = Math.min(100, baseHappiness + bonus);

  // Sauvegarde différée du bonheur gagné en caresses / jeux
  const scheduleSave = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      const gained = pendingBonus.current;
      if (!gained) return;
      pendingBonus.current = 0;
      const value = Math.min(100, happinessNow(dog, Date.now()) + gained);
      const at = new Date().toISOString();
      const { error } = await getSupabase()
        .from("dachshunds")
        .update({ happiness: value, last_petted_at: at })
        .eq("user_id", userId);
      if (!error) {
        patchDog({ happiness: value, last_petted_at: at });
        setBonus(0);
      }
    }, 1500);
  }, [dog, patchDog, userId]);

  useEffect(
    () => () => {
      if (petTimer.current) clearTimeout(petTimer.current);
      if (saveTimer.current) clearTimeout(saveTimer.current);
    },
    [],
  );

  const addHappiness = useCallback(
    (n: number) => {
      pendingBonus.current += n;
      setBonus((b) => b + n);
      scheduleSave();
    },
    [scheduleSave],
  );

  const onStroke = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (action === "running" || action === "eating" || action === "fetching") return;
    if (e.pointerType !== "mouse" && e.buttons === 0) return;
    const s = strokeRef.current;
    if (!s.has) {
      s.lastX = e.clientX;
      s.lastY = e.clientY;
      s.has = true;
      return;
    }
    const d = Math.hypot(e.clientX - s.lastX, e.clientY - s.lastY);
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    if (d > 80) return; // saut de curseur, pas une caresse
    s.dist += d;
    if (napping) {
      if (s.dist > 260) {
        s.dist = 0;
        setMessage(`Chut… ${dog.name} dort paisiblement. Il se réveillera à ta première bonne réponse 💤`);
      }
      return;
    }
    if (action !== "petting") {
      setAction("petting");
      setMessage(`${dog.name} ferme les yeux de bonheur… Continue, il adore ça 💕`);
    }
    if (petTimer.current) clearTimeout(petTimer.current);
    petTimer.current = setTimeout(() => setAction("none"), 900);

    if (s.dist > 110) {
      s.dist = 0;
      const room = roomRef.current?.getBoundingClientRect();
      if (room) {
        const id = ++heartId.current;
        setHearts((h) => [...h, { id, x: e.clientX - room.left, y: e.clientY - room.top }]);
        setTimeout(() => setHearts((h) => h.filter((it) => it.id !== id)), 1100);
      }
      if (happiness < 100) addHappiness(1);
    }
  };

  const onLeave = () => {
    strokeRef.current.has = false;
  };

  const throwBall = async (targetPct?: number) => {
    if (napping || action !== "none" || busy) {
      if (napping) setMessage(`${dog.name} dort. On jouera à la balle après ta prochaine révision 🎾`);
      return;
    }
    const target = targetPct ?? 12 + Math.random() * 76;
    setBusy(true);
    setBall({ x: target, flying: true });
    setMessage("Va chercher ! 🎾");
    await sleep(550);
    setBall({ x: target, flying: false });
    setFacingLeft(target < x);
    setAction("running");
    const dist = Math.abs(target - x);
    setX(target);
    await sleep(250 + dist * 14);
    setAction("fetching");
    setBall(null);
    setFacingLeft(HOME_X < target);
    setX(HOME_X);
    await sleep(250 + Math.abs(target - HOME_X) * 14);
    setFacingLeft(false);
    setBall({ x: HOME_X + 7, flying: false });
    setAction("none");
    setMessage(`${dog.name} te rapporte la balle, la queue en hélice ! Bonheur +3`);
    addHappiness(3);
    setBusy(false);
    setTimeout(() => setBall(null), 2500);
  };

  const onRoomClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dogRef.current?.contains(e.target as Node)) return;
    const room = roomRef.current?.getBoundingClientRect();
    if (!room) return;
    const pct = ((e.clientX - room.left) / room.width) * 100;
    void throwBall(Math.max(10, Math.min(90, pct)));
  };

  const feed = async () => {
    if (busy || action !== "none") return;
    if (profile.kibbles < 5) {
      setMessage("Plus de croquettes… Une petite balade TOEIC pour en gagner ? 🍪");
      return;
    }
    if (hunger >= 100) {
      setMessage(`${dog.name} a le ventre bien rond, il n'a plus faim !`);
      return;
    }
    setBusy(true);
    const { data, error } = await getSupabase().rpc("feed_dog", { p_portions: 1 });
    if (error) {
      setMessage(friendlyError(error));
      setBusy(false);
      return;
    }
    const res = data as { hunger: number; kibbles: number };
    setBowlFull(true);
    if (!napping) {
      setFacingLeft(false);
      setAction("running");
      setX(BOWL_X - 14);
      await sleep(700);
      setAction("eating");
      setMessage("Crunch crunch crunch… 😋");
      await sleep(2400);
    } else {
      setMessage(`Gamelle remplie ! ${dog.name} la dévorera à son réveil.`);
      await sleep(600);
    }
    setBowlFull(false);
    patchDog({ hunger: res.hunger, last_fed_at: new Date().toISOString() });
    patchProfile({ kibbles: res.kibbles });
    tickNow();
    if (!napping) {
      setAction("running");
      setX(HOME_X);
      setFacingLeft(true);
      await sleep(600);
      setFacingLeft(false);
      setAction("none");
      setMessage(`Miam ! Ventre de ${dog.name} : ${res.hunger}/100. Merci pour les croquettes 💕`);
    }
    setBusy(false);
  };

  const mood: DogMood = napping
    ? "sleeping"
    : action === "petting"
      ? "petting"
      : action === "eating"
        ? "eating"
        : action === "running" || action === "fetching"
          ? "excited"
          : hunger < 25
            ? "sad_supportive"
            : happiness > 70
              ? "happy"
              : "idle";

  const energy = studiedToday(profile, today) ? 100 : napping ? 15 : 55;

  return (
    <section className="card overflow-hidden" aria-labelledby="room-title">
      <h2 id="room-title" className="sr-only">
        La maison de {dog.name}
      </h2>
      <div
        ref={roomRef}
        onClick={onRoomClick}
        className="relative aspect-[4/3] w-full cursor-pointer select-none overflow-hidden sm:aspect-[16/8]"
        aria-label="Clique sur le sol pour lancer la balle"
      >
        {/* Mur, fenêtre, sol */}
        <div className="absolute inset-0 bg-gradient-to-b from-rose-soft to-cream" />
        <div className="absolute left-[8%] top-[10%] h-[34%] w-[22%] rounded-2xl border-[6px] border-white bg-gradient-to-b from-[#cfe9ff] to-meadow-soft shadow-soft">
          <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 bg-white" />
          <div className="absolute inset-y-0 left-1/2 w-1.5 -translate-x-1/2 bg-white" />
          <span className="absolute right-2 top-1 text-lg" aria-hidden="true">
            {napping ? "🌙" : "☀️"}
          </span>
        </div>
        <div className="absolute right-[10%] top-[12%] text-[clamp(1.5rem,4vw,2.5rem)]" aria-hidden="true">
          🪴
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-b from-caramel to-caramel-strong/70">
          <div
            className="absolute inset-0 opacity-30"
            style={{ backgroundImage: "repeating-linear-gradient(90deg, transparent 0 46px, rgb(138 75 31 / 0.35) 46px 48px)" }}
          />
        </div>
        <div className="absolute bottom-[6%] left-1/2 h-[16%] w-[56%] -translate-x-1/2 rounded-[50%] bg-meadow/80" />

        {/* Niche décorée */}
        {dog.equipped_accessories.includes("kennel") && (
          <div className="absolute bottom-[20%] left-[3%] w-[20%]" aria-label="Niche décorée">
            <svg viewBox="0 0 120 110" className="w-full">
              <path d="M10 50 L60 10 L110 50 Z" fill="#e08e76" />
              <rect x="18" y="48" width="84" height="58" rx="6" fill="#f6cdbf" />
              <path d="M44 106 V78 a16 16 0 0 1 32 0 V106 Z" fill="#4a3b33" />
              <path d="M20 52 q10 10 20 0 q10 10 20 0 q10 10 20 0 q10 10 20 0" stroke="#ff9db6" strokeWidth="4" fill="none" />
              <circle cx="60" cy="34" r="6" fill="#fff6dc" />
            </svg>
          </div>
        )}

        {/* Gamelle */}
        <div className="absolute bottom-[12%] w-[13%]" style={{ left: `${BOWL_X}%` }} aria-hidden="true">
          <svg viewBox="0 0 100 50" className="w-full">
            <ellipse cx="50" cy="16" rx="44" ry="10" fill="#b23a62" />
            <AnimatePresence>
              {bowlFull && (
                <motion.g initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 2.2 } }}>
                  {[20, 32, 44, 56, 68, 80, 38, 62].map((cx, i) => (
                    <circle key={i} cx={cx} cy={i > 5 ? 8 : 13} r="6" fill="#c98a4b" />
                  ))}
                </motion.g>
              )}
            </AnimatePresence>
            <path d="M6 16 Q10 46 50 46 Q90 46 94 16 Z" fill="#ff9db6" />
            <text x="50" y="38" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">
              {dog.name.slice(0, 8).toUpperCase()}
            </text>
          </svg>
        </div>

        {/* Balle de tennis */}
        <AnimatePresence>
          {ball && (
            <motion.div
              className="absolute bottom-[14%] h-[7%] min-h-4 w-auto"
              style={{ aspectRatio: "1" }}
              initial={{ left: `${HOME_X}%`, y: 0, opacity: 1 }}
              animate={
                ball.flying
                  ? { left: `${ball.x}%`, y: [0, -120, 0], rotate: 360 }
                  : { left: `${ball.x}%`, y: 0 }
              }
              exit={{ opacity: 0 }}
              transition={{ duration: ball.flying ? 0.55 : 0.2 }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 20 20" className="h-full w-full">
                <circle cx="10" cy="10" r="9" fill="#d6f25c" stroke="#a5c23a" strokeWidth="1" />
                <path d="M2 7 Q10 10 18 7 M2 13 Q10 10 18 13" stroke="#fff" strokeWidth="1.4" fill="none" />
              </svg>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Le teckel */}
        <motion.div
          ref={dogRef}
          className="absolute bottom-[5%] w-[46%] max-w-[420px] -translate-x-1/2 touch-none sm:w-[34%]"
          animate={{ left: `${x}%` }}
          transition={{ type: "tween", ease: "easeInOut", duration: action === "running" || action === "fetching" ? 0.6 : 0.4 }}
          onPointerMove={onStroke}
          onPointerLeave={onLeave}
          onPointerUp={onLeave}
          onClick={(e) => e.stopPropagation()}
          style={{ cursor: napping ? "default" : "grab" }}
        >
          <Dachshund
            coat={dog.coat_type}
            mood={mood}
            accessories={dog.equipped_accessories.filter((a) => a !== "kennel")}
            flip={facingLeft}
            className="w-full"
            title={`${dog.name}, ton teckel${napping ? " (endormi)" : ""}`}
          />
        </motion.div>

        {/* Cœurs de caresse */}
        <AnimatePresence>
          {hearts.map((h) => (
            <motion.span
              key={h.id}
              className="pointer-events-none absolute text-2xl"
              style={{ left: h.x - 12, top: h.y - 24 }}
              initial={{ opacity: 1, y: 0, scale: 0.6 }}
              animate={{ opacity: 0, y: -60, scale: 1.2 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              aria-hidden="true"
            >
              💗
            </motion.span>
          ))}
        </AnimatePresence>

        <p className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/85 px-3 py-1 text-xs font-extrabold text-ink-soft">
          {napping ? "💤 Sieste sous la couverture" : "Frotte sa tête ou son dos · Clique au sol pour lancer la balle"}
        </p>
      </div>

      <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[1.3fr_1fr]">
        <DogBubble coat={dog.coat_type} mood={mood === "sleeping" ? "sleeping" : "happy"} message={message} size="w-20" />
        <div className="space-y-2.5">
          <Gauge icon={<Utensils className="h-4 w-4" aria-hidden="true" />} label="Ventre" value={hunger} tone="caramel" />
          <Gauge icon={<Heart className="h-4 w-4" aria-hidden="true" />} label="Bonheur" value={happiness} tone="rose" />
          <Gauge icon={<Zap className="h-4 w-4" aria-hidden="true" />} label="Forme" value={energy} tone="meadow" />
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" onClick={() => void feed()} disabled={busy} className="btn flex-1 bg-caramel-strong px-4 py-2.5 text-sm text-ink">
              🥣 Gamelle (5 🍪)
            </button>
            <button
              type="button"
              onClick={() => void throwBall()}
              disabled={busy || napping}
              className="btn flex-1 bg-meadow-strong px-4 py-2.5 text-sm text-ink"
            >
              🎾 Lancer la balle
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Gauge({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  tone: "caramel" | "rose" | "meadow";
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm font-extrabold">
        <span className="flex items-center gap-1.5">
          {icon}
          {label}
        </span>
        <span className="tabular-nums">{Math.round(value)}/100</span>
      </div>
      <Meter value={value / 100} label={`${label} : ${Math.round(value)} sur 100`} tone={tone} />
    </div>
  );
}
