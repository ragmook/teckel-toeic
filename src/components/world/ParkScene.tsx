"use client";

import { animate, motion, useMotionTemplate, useMotionValue, useTransform } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useReadyApp } from "../AppProvider";
import DachshundEngine, { type Pose } from "../DachshundEngine";
import DialogueBox, { type DialogueAction } from "./DialogueBox";
import Hotspot, { type Box } from "./Hotspot";
import HUD from "./HUD";
import { FlowersArt, TreeArt } from "./props";
import { PERSONA_BARK, pick } from "@/data/dogLines";
import { useToday } from "@/hooks/useLocalStorage";
import { usePortrait } from "@/hooks/useOrientation";
import { dogLook, friendlyError, isNapping, liveStreak, studiedToday, toISODate, type DogRow, type DuoRow } from "@/lib/game";
import { loadDuo, loadPack, type Pack } from "@/lib/social";
import { sfx } from "@/lib/sound";
import { getSupabase } from "@/lib/supabase";

interface ParkLayout {
  horizon: number;
  cabin: Box;
  ring: Box;
  sign: Box;
  home: Box;
  trees: Box[];
  flowers: Box;
  zone: { x0: number; x1: number; y0: number; y1: number };
  dogW: number;
}

const WIDE: ParkLayout = {
  horizon: 46,
  cabin: { x: 2, y: 20, w: 20, h: 34 },
  sign: { x: 27, y: 32, w: 9, h: 22 },
  ring: { x: 57, y: 22, w: 29, h: 32 },
  home: { x: 88, y: 30, w: 11, h: 24 },
  trees: [
    { x: 38, y: 12, w: 10, h: 38 },
    { x: 46, y: 18, w: 8, h: 30 },
  ],
  flowers: { x: 22, y: 86, w: 12, h: 8 },
  zone: { x0: 8, x1: 92, y0: 62, y1: 94 },
  dogW: 15,
};

const TALL: ParkLayout = {
  horizon: 32,
  cabin: { x: 2, y: 13, w: 44, h: 21 },
  ring: { x: 50, y: 13, w: 48, h: 21 },
  sign: { x: 6, y: 37, w: 20, h: 15 },
  home: { x: 74, y: 37, w: 22, h: 15 },
  trees: [{ x: 36, y: 30, w: 22, h: 22 }],
  flowers: { x: 4, y: 92, w: 30, h: 5 },
  zone: { x0: 14, x1: 86, y0: 60, y1: 92 },
  dogW: 36,
};

interface Walker {
  key: string;
  name: string;
  username: string;
  dog: DogRow;
  streak: number;
  studied: boolean;
  napping: boolean;
  me: boolean;
  friendId?: string;
  barkedToday?: boolean;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Le Parc des Amis : les teckels de la meute s'y promènent en liberté. */
export default function ParkScene() {
  const { profile, dog, userId, inbox } = useReadyApp();
  const router = useRouter();
  const portrait = usePortrait();
  const L = portrait ? TALL : WIDE;
  const today = useToday();
  const [pack, setPack] = useState<Pack | null>(null);
  const [duo, setDuo] = useState<DuoRow | null>(null);
  const [line, setLine] = useState<{ text: string; actions?: DialogueAction[] } | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([loadPack(userId), loadDuo(userId)])
      .then(([p, d]) => {
        if (!alive) return;
        setPack(p);
        setDuo(d);
      })
      .catch(() => alive && setPack({ friends: [], incoming: [], outgoing: [] }));
    return () => {
      alive = false;
    };
  }, [userId]);

  const walkers: Walker[] = [
    {
      key: "me",
      name: dog.name,
      username: profile.username,
      dog,
      streak: liveStreak(profile, today),
      studied: studiedToday(profile, today),
      napping: isNapping(profile, today),
      me: true,
    },
    ...(pack?.friends ?? [])
      .filter((f) => f.dog)
      .slice(0, 7)
      .map((f) => ({
        key: f.profile.id,
        name: f.dog!.name,
        username: f.profile.username,
        dog: f.dog!,
        streak: liveStreak(f.profile, today),
        studied: studiedToday(f.profile, today),
        napping: isNapping(f.profile, today),
        me: false,
        friendId: f.profile.id,
        barkedToday: !!f.friendship.last_bark_at && Date.parse(f.friendship.last_bark_at) > Date.parse(`${today}T00:00:00`),
      })),
  ];

  const bark = async (w: Walker) => {
    const { error } = await getSupabase().rpc("send_bark", { p_friend: w.friendId, p_today: toISODate(new Date()) });
    if (error) return setLine({ text: friendlyError(error) });
    sfx.bark();
    setLine({ text: `Wouf ! @${w.username} verra ton rappel à sa prochaine visite. ${w.name} remue déjà la queue 🐕‍🦺` });
  };

  const onWalker = (w: Walker) => {
    if (w.me) {
      sfx.bark();
      return setLine({ text: pick(PERSONA_BARK[dog.personality ?? "playful"](dog.name)) });
    }
    const status = w.napping
      ? `${w.name} fait la sieste : @${w.username} n'a pas révisé depuis 2 jours.`
      : w.studied
        ? `${w.name} a déjà fait sa balade TOEIC aujourd'hui ✅ (série : ${w.streak} j).`
        : `${w.name} n'a pas encore révisé aujourd'hui. Un petit Wouf de rappel ?`;
    const actions: DialogueAction[] = [];
    if (!w.studied && !w.barkedToday) actions.push({ label: "Wouf de rappel", tone: "rose", onClick: () => void bark(w) });
    actions.push({ label: "Défier au ring", tone: "lavender", onClick: () => router.push(`/duels?ami=${w.friendId}`) });
    setLine({ text: `@${w.username} · ${status}`, actions });
  };

  const intro =
    pack && pack.friends.length === 0
      ? `Le parc est bien calme… La cabane de la Meute permet d'inviter tes amis : leurs teckels viendront jouer ici 🌳`
      : `Bienvenue au parc ! Clique sur un teckel pour lui dire bonjour, ou va au ring pour un duel 🥊`;

  const go = (href: string) => {
    sfx.open();
    router.push(href);
  };
  const zOf = (b: Box) => Math.round(b.y + b.h);

  return (
    <div className="fixed inset-0 select-none overflow-hidden">
      {/* Ciel, collines, pelouse */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(#bfe3ff, #eaf6ff)" }} aria-hidden="true" />
      <div className="absolute inset-x-0" style={{ top: `${L.horizon - 8}%`, height: "16%" }} aria-hidden="true">
        <svg viewBox="0 0 100 20" preserveAspectRatio="none" className="h-full w-full">
          <path d="M0 20 Q15 2 32 12 Q50 0 68 10 Q84 2 100 12 L100 20 Z" fill="#a5dc8f" />
        </svg>
      </div>
      <div
        className="absolute inset-x-0 bottom-0"
        style={{
          top: `${L.horizon}%`,
          backgroundImage:
            "radial-gradient(circle at 12px 12px, rgb(255 255 255 / 0.25) 2px, transparent 2.5px), linear-gradient(#b5e3a0, #8fd07a)",
          backgroundSize: "24px 24px, auto",
        }}
        aria-hidden="true"
      />
      <div
        className="absolute rounded-[50%] bg-[#e9cf9f]/70"
        style={{ left: "6%", right: "6%", top: `${L.zone.y0 + 4}%`, bottom: "4%" }}
        aria-hidden="true"
      />
      <motion.span
        className="absolute text-5xl"
        style={{ top: "8%", left: "10%" }}
        animate={{ x: [0, 30, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden="true"
      >
        ☁️
      </motion.span>
      <motion.span
        className="absolute text-4xl"
        style={{ top: "4%", right: "20%" }}
        animate={{ x: [0, -24, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden="true"
      >
        ☁️
      </motion.span>
      {L.trees.map((t, i) => (
        <div key={i} className="pointer-events-none absolute" style={{ left: `${t.x}%`, top: `${t.y}%`, width: `${t.w}%`, height: `${t.h}%`, zIndex: zOf(t) }}>
          <TreeArt />
        </div>
      ))}
      <div className="pointer-events-none absolute" style={{ left: `${L.flowers.x}%`, top: `${L.flowers.y}%`, width: `${L.flowers.w}%`, height: `${L.flowers.h}%`, zIndex: zOf(L.flowers) }}>
        <FlowersArt />
      </div>

      <Hotspot box={L.cabin} z={zOf(L.cabin)} label="Cabane de la Meute" hint="Amis, invitations" badge={inbox.friendRequests || null} onActivate={() => go("/meute")}>
        <CabinArt flag={inbox.friendRequests > 0} />
      </Hotspot>
      <Hotspot
        box={L.sign}
        z={zOf(L.sign)}
        label="Promenade en duo"
        hint={duo ? `${duo.current_progress}/${duo.weekly_target}` : "Objectif à deux"}
        onActivate={() => go("/duo")}
      >
        <DuoSignArt progress={duo ? duo.current_progress / duo.weekly_target : null} />
      </Hotspot>
      <Hotspot box={L.ring} z={zOf(L.ring)} label="Le ring" hint="Duels & arène live" badge={inbox.pendingBattles || null} onActivate={() => go("/duels")}>
        <RingArt />
      </Hotspot>
      <Hotspot box={L.home} z={zOf(L.home)} label="Retour à la maison" onActivate={() => go("/")}>
        <HomeGateArt />
      </Hotspot>

      {walkers.map((w, i) => (
        <ParkWalker key={w.key} w={w} layout={L} index={i} onClick={() => onWalker(w)} />
      ))}

      <HUD />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[120] px-3 pb-3 sm:pb-5">
        <DialogueBox speaker={dog.name} text={line?.text ?? intro} actions={line?.actions} />
      </div>
    </div>
  );
}

function ParkWalker({ w, layout: L, index, onClick }: { w: Walker; layout: ParkLayout; index: number; onClick: () => void }) {
  const start = { x: L.zone.x0 + ((index * 23 + 10) % (L.zone.x1 - L.zone.x0)), y: L.zone.y0 + ((index * 13 + 6) % (L.zone.y1 - L.zone.y0)) };
  const x = useMotionValue(start.x);
  const y = useMotionValue(start.y);
  const left = useMotionTemplate`${x}%`;
  const top = useMotionTemplate`${y}%`;
  const scale = useTransform(y, [L.zone.y0, L.zone.y1], [0.85, 1.1]);
  const zIndex = useTransform(y, (v) => Math.round(v));
  const [pose, setPose] = useState<Pose>(w.napping ? "sleep" : "stand");
  const [flip, setFlip] = useState(index % 2 === 1);
  const zone = useRef(L.zone);

  useEffect(() => {
    zone.current = L.zone;
  }, [L.zone]);

  useEffect(() => {
    if (w.napping) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      const z = zone.current;
      const tx = rand(z.x0, z.x1);
      const ty = rand(z.y0, z.y1);
      const dist = Math.hypot((tx - x.get()) * 1.6, ty - y.get());
      const run = Math.random() < 0.2;
      const duration = Math.max(0.6, dist / (run ? 26 : 9));
      setFlip(tx < x.get());
      setPose(run ? "run" : "walk");
      animate(x, tx, { duration, ease: "linear" });
      animate(y, ty, {
        duration,
        ease: "linear",
        onComplete: () => {
          if (!alive) return;
          const r = Math.random();
          setPose(r < 0.35 ? "sit" : r < 0.5 ? "hop" : "stand");
          timer = setTimeout(step, rand(1800, 5200));
        },
      });
    };
    timer = setTimeout(step, rand(300, 2600));
    return () => {
      alive = false;
      clearTimeout(timer);
      x.stop();
      y.stop();
    };
  }, [w.napping, x, y]);

  return (
    <motion.button
      type="button"
      className="absolute"
      style={{ left, top, zIndex, scale, width: `${L.dogW}%`, x: "-50%", y: "-88%", originX: 0.5, originY: 0.9 }}
      onClick={onClick}
      aria-label={`${w.name}, le teckel de ${w.me ? "toi" : `@${w.username}`}`}
    >
      <DachshundEngine
        {...dogLook(w.dog)}
        pose={pose}
        expression={w.studied ? "happy" : "neutral"}
        happiness={w.studied ? 90 : 55}
        lookAtPointer={w.me}
        flip={flip}
        className="w-full"
      />
      <span className="mx-auto -mt-1 block w-fit whitespace-nowrap rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-black shadow-pop-sm">
        {w.name} {w.me && "(toi)"}
        <span className="ml-1 text-terracotta-ink">🔥{w.streak}</span>
        {w.studied && <span className="ml-1">✅</span>}
      </span>
    </motion.button>
  );
}

const fit = { width: "100%", height: "100%", preserveAspectRatio: "xMidYMax meet" } as const;

function CabinArt({ flag }: { flag: boolean }) {
  return (
    <svg viewBox="0 0 180 150" {...fit} aria-hidden="true">
      <ellipse cx="90" cy="146" rx="86" ry="5" fill="#4a3b33" opacity="0.12" />
      <rect x="22" y="62" width="136" height="82" rx="6" fill="#d9a676" />
      {[74, 88, 102, 116, 130].map((y) => (
        <path key={y} d={`M22 ${y} H158`} stroke="#c98f5e" strokeWidth="2" />
      ))}
      <path d="M8 66 L90 14 L172 66 Z" fill="#e08e76" />
      <path d="M8 66 L90 14 L172 66" stroke="#c96f57" strokeWidth="6" fill="none" strokeLinejoin="round" />
      <rect x="70" y="92" width="40" height="52" rx="18" fill="#8a5a3c" />
      <circle cx="102" cy="120" r="3" fill="#f2c14e" />
      <rect x="32" y="84" width="28" height="24" rx="4" fill="#bfe3ff" stroke="#fffdf9" strokeWidth="4" />
      <rect x="120" y="84" width="28" height="24" rx="4" fill="#bfe3ff" stroke="#fffdf9" strokeWidth="4" />
      <rect x="58" y="40" width="64" height="18" rx="5" fill="#fffdf9" />
      <text x="90" y="53" textAnchor="middle" fontSize="11" fontWeight="900" fill="#8a4b1f">MEUTE</text>
      {/* Boîte aux lettres */}
      <rect x="160" y="104" width="5" height="40" fill="#a87a55" />
      <rect x="150" y="90" width="26" height="16" rx="6" fill="#ff9db6" />
      {flag && <rect x="172" y="76" width="12" height="9" fill="#ff5c7a" />}
      {flag && <rect x="172" y="76" width="2.5" height="20" fill="#4a3b33" />}
    </svg>
  );
}

function RingArt() {
  return (
    <svg viewBox="0 0 220 140" {...fit} aria-hidden="true">
      <ellipse cx="110" cy="136" rx="106" ry="5" fill="#4a3b33" opacity="0.12" />
      <path d="M14 104 L206 104 L190 134 L30 134 Z" fill="#b99ce3" />
      <path d="M14 104 L206 104 L196 92 L24 92 Z" fill="#e2d4f0" />
      {[24, 196].map((x) => (
        <rect key={x} x={x - 4} y="34" width="8" height="64" rx="3" fill="#6a4a9e" />
      ))}
      {[48, 62, 76].map((y, i) => (
        <path key={y} d={`M24 ${y} L196 ${y}`} stroke={["#ff9db6", "#fffdf9", "#8fd6b3"][i]} strokeWidth="4" strokeLinecap="round" />
      ))}
      <rect x="70" y="6" width="80" height="22" rx="7" fill="#fffdf9" stroke="#b99ce3" strokeWidth="3" />
      <text x="110" y="22" textAnchor="middle" fontSize="12" fontWeight="900" fill="#6a4a9e">RING 🥊</text>
      <circle cx="40" cy="100" r="2" fill="#fffdf9" />
      <circle cx="180" cy="100" r="2" fill="#fffdf9" />
    </svg>
  );
}

function DuoSignArt({ progress }: { progress: number | null }) {
  const p = Math.max(0, Math.min(1, progress ?? 0));
  return (
    <svg viewBox="0 0 80 110" {...fit} aria-hidden="true">
      <ellipse cx="40" cy="107" rx="26" ry="3" fill="#4a3b33" opacity="0.12" />
      <rect x="36" y="30" width="8" height="78" rx="3" fill="#a87a55" />
      <path d="M6 12 L66 12 L76 26 L66 40 L6 40 Z" fill="#f6e2c8" stroke="#c98f5e" strokeWidth="3" strokeLinejoin="round" />
      <text x="38" y="31" textAnchor="middle" fontSize="13">🐾🐾</text>
      <rect x="10" y="50" width="60" height="10" rx="5" fill="#fffdf9" stroke="#c98f5e" strokeWidth="2" />
      <rect x="12" y="52" width={56 * p} height="6" rx="3" fill="#b99ce3" />
    </svg>
  );
}

function HomeGateArt() {
  return (
    <svg viewBox="0 0 100 110" {...fit} aria-hidden="true">
      <ellipse cx="50" cy="107" rx="46" ry="3" fill="#4a3b33" opacity="0.12" />
      <path d="M12 106 L12 40 Q50 4 88 40 L88 106" stroke="#c98f5e" strokeWidth="8" fill="none" />
      <path d="M30 44 L50 26 L70 44 L70 74 L30 74 Z" fill="#ffd6e0" />
      <path d="M26 46 L50 24 L74 46" stroke="#e08e76" strokeWidth="5" fill="none" strokeLinejoin="round" />
      <rect x="44" y="56" width="12" height="18" rx="4" fill="#e08e76" />
      <rect x="22" y="82" width="56" height="16" rx="5" fill="#fffdf9" stroke="#c98f5e" strokeWidth="2" />
      <text x="50" y="94" textAnchor="middle" fontSize="10" fontWeight="900" fill="#8a4b1f">MAISON</text>
    </svg>
  );
}
