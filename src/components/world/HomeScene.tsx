"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useTransform,
  type AnimationPlaybackControls,
} from "framer-motion";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useReadyApp } from "../AppProvider";
import DachshundEngine, { type Expression, type Pose } from "../DachshundEngine";
import DialogueBox, { type DialogueAction } from "./DialogueBox";
import Hotspot from "./Hotspot";
import HUD from "./HUD";
import { LANDSCAPE, PORTRAIT, center, type SceneLayout, type Zone } from "./layouts";
import {
  BallArt,
  BoneMoundArt,
  BowlArt,
  BrushArt,
  DeskArt,
  FlowersArt,
  FrameArt,
  GateArt,
  KennelArt,
  PlantArt,
  ToyBasketArt,
  TreeArt,
  WardrobeArt,
  WindowArt,
} from "./props";
import RoomBackdrop from "./RoomBackdrop";
import { HOME_GREETINGS, PERSONA_BARK, PERSONA_GREETINGS, PERSONA_PET, pick, pickStable } from "@/data/dogLines";
import { useToday } from "@/hooks/useLocalStorage";
import { useNow, tickNow } from "@/hooks/useNow";
import { usePortrait } from "@/hooks/useOrientation";
import { loadBones } from "@/lib/api";
import { dogLook, friendlyError, happinessNow, hungerNow, isNapping, type BoneRow } from "@/lib/game";
import { sfx } from "@/lib/sound";
import { getSupabase } from "@/lib/supabase";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clampTo = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

interface Line {
  key: string;
  text: string;
  actions?: DialogueAction[];
}

type BallState =
  | { s: "rest" }
  | { s: "held" }
  | { s: "flying" }
  | { s: "ground" }
  | { s: "mouth" };

interface Particle {
  id: number;
  x: number;
  y: number;
  kind: "heart" | "sparkle" | "dirt";
}

/**
 * La maison du teckel : scène plein écran où tout passe par des objets
 * cliquables (gamelle, bureau, armoire, balle, brosse, os, portail).
 */
export default function HomeScene() {
  const { profile, dog, userId, inbox, patchDog, patchProfile, refreshInbox } = useReadyApp();
  const router = useRouter();
  const portrait = usePortrait();
  const L: SceneLayout = portrait ? PORTRAIT : LANDSCAPE;
  const now = useNow();
  const today = useToday();
  const napping = isNapping(profile, today);
  const persona = dog.personality ?? "playful";
  const look = dogLook(dog);
  const hasKennel = dog.equipped_accessories.includes("kennel");
  const night = now ? (() => {
    const h = new Date(now).getHours();
    return h >= 21 || h < 7;
  })() : false;

  // ── État du teckel ──
  const [pose, setPose] = useState<Pose>(napping ? "sleep" : "stand");
  const [facingLeft, setFacingLeft] = useState(false);
  const [bonus, setBonus] = useState(0);
  const [ball, setBall] = useState<BallState>({ s: "rest" });
  const [brush, setBrush] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [bowlFull, setBowlFull] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [bones, setBones] = useState<BoneRow[]>([]);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);

  const hunger = now ? hungerNow(dog, now) : dog.hunger;
  const happiness = Math.min(100, (now ? happinessNow(dog, now) : dog.happiness) + bonus);
  const dueBones = bones.filter((b) => b.mastery_level < 2 && now && Date.parse(b.next_review_at) <= now).length;
  const buried = bones.filter((b) => b.mastery_level < 2).length;

  // ── Position (en % de la scène) ──
  const layoutRef = useRef(L);
  const dx = useMotionValue(napping ? L.bed.x : L.home.x);
  const dy = useMotionValue(napping ? L.bed.y : L.home.y);
  const left = useMotionTemplate`${dx}%`;
  const top = useMotionTemplate`${dy}%`;
  const depth = useTransform(dy, (y) => {
    const l = layoutRef.current;
    const z = y > (l.gardenY ?? 999) ? l.garden : l.floor;
    return 0.84 + 0.26 * clampTo((y - z.y0) / Math.max(1, z.y1 - z.y0), 0, 1);
  });
  const zIndex = useTransform(dy, (y) => Math.round(y));
  const bx = useMotionValue(0);
  const by = useMotionValue(0);
  const ballLeft = useMotionTemplate`${bx}%`;
  const ballTop = useMotionTemplate`${by}%`;
  const ballZ = useTransform(by, (y) => Math.round(y) + 1);

  const stageRef = useRef<HTMLDivElement>(null);
  const controls = useRef<AnimationPlaybackControls[]>([]);
  const action = useRef(0);
  const busy = useRef(false);
  const stroke = useRef({ dist: 0, x: 0, y: 0, has: false, down: 0, drag: 0 });
  const petTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef(0);
  const pid = useRef(0);

  useEffect(() => {
    layoutRef.current = L;
  }, [L]);

  // ── Dialogue ──
  const greeting = useMemo(() => {
    if (napping) return `${dog.name} s'est endormi sous sa couverture en t'attendant. Pas de culpabilité : une bonne réponse au bureau d'étude et il se réveille 💤`;
    const seed = profile.total_answers + (today ? Number(today.slice(-2)) : 0);
    return pickStable([...PERSONA_GREETINGS[persona](dog.name), ...HOME_GREETINGS(dog.name)], seed);
  }, [dog.name, napping, persona, profile.total_answers, today]);
  const [queue, setQueue] = useState<Line[]>([]);
  const shown = useRef(new Set<string>());
  const line: Line = queue[0] ?? { key: "greeting", text: greeting };

  const say = useCallback((text: string, actions?: DialogueAction[]) => {
    setQueue([{ key: `say-${++pid.current}`, text, actions }]);
  }, []);

  // Notifications de la meute, annoncées par le teckel
  useEffect(() => {
    const add: Line[] = [];
    if (inbox.barks.length && !shown.current.has(`barks-${inbox.barks[0].id}`)) {
      shown.current.add(`barks-${inbox.barks[0].id}`);
      const names = inbox.barks.map((b) => `@${b.from_username}`).join(", ");
      add.push({
        key: `barks-${inbox.barks[0].id}`,
        text: `Wouf de rappel ! ${names} ${inbox.barks.length > 1 ? "t'encouragent" : "t'encourage"} à faire ta balade du jour 🐾`,
        actions: [
          {
            label: "Merci, j'y vais !",
            tone: "meadow",
            onClick: () => {
              const ids = inbox.barks.map((b) => b.id);
              void getSupabase()
                .from("barks")
                .update({ seen_at: new Date().toISOString() })
                .in("id", ids)
                .then(() => refreshInbox());
              router.push("/balade");
            },
          },
        ],
      });
    }
    if (inbox.pendingBattles && !shown.current.has(`battles-${inbox.pendingBattles}`)) {
      shown.current.add(`battles-${inbox.pendingBattles}`);
      add.push({
        key: `battles-${inbox.pendingBattles}`,
        text: `${inbox.pendingBattles > 1 ? `${inbox.pendingBattles} défis t'attendent` : "Un défi t'attend"} sur le ring du parc ! ${dog.name} sautille déjà sur place 🥊`,
        actions: [{ label: "Aller au ring", tone: "rose", onClick: () => router.push("/duels") }],
      });
    }
    if (inbox.friendRequests && !shown.current.has(`friends-${inbox.friendRequests}`)) {
      shown.current.add(`friends-${inbox.friendRequests}`);
      add.push({
        key: `friends-${inbox.friendRequests}`,
        text: `Quelqu'un veut rejoindre ta meute ! Le drapeau de la boîte aux lettres est levé 📬`,
        actions: [{ label: "Voir la meute", tone: "lavender", onClick: () => router.push("/meute") }],
      });
    }
    if (add.length) queueMicrotask(() => setQueue((q) => [...(q.length ? q : [{ key: "greeting", text: greeting }]), ...add]));
  }, [inbox, dog.name, greeting, refreshInbox, router]);

  useEffect(() => {
    let alive = true;
    loadBones(userId)
      .then((b) => alive && setBones(b))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [userId]);

  // ── Déplacements ──
  const stopMoves = () => {
    controls.current.forEach((c) => c.stop());
    controls.current = [];
  };

  const scaleAt = (y: number) => {
    const z = y > (L.gardenY ?? 999) ? L.garden : L.floor;
    return 0.84 + 0.26 * clampTo((y - z.y0) / Math.max(1, z.y1 - z.y0), 0, 1);
  };

  const moveTo = (x: number, y: number, gait: "walk" | "run" = "walk") =>
    new Promise<void>((resolve) => {
      stopMoves();
      const fx = dx.get();
      const fy = dy.get();
      const aspect = portrait ? 0.5 : 1.7;
      const dist = Math.hypot((x - fx) * aspect, y - fy);
      if (dist < 0.8) return resolve();
      setFacingLeft(x < fx);
      setPose(gait);
      const duration = Math.max(0.3, dist / (gait === "run" ? 34 : 13));
      controls.current = [
        animate(dx, x, { duration, ease: "linear" }),
        animate(dy, y, {
          duration,
          ease: "linear",
          onComplete: () => {
            setPose("stand");
            resolve();
          },
        }),
      ];
    });

  /** Place le museau du teckel sur un point (gamelle, balle, os). */
  const snoutTo = async (tx: number, ty: number, gait: "walk" | "run" = "run") => {
    const comingFromRight = dx.get() > tx;
    const w = L.dogW * scaleAt(ty);
    const x = tx + (comingFromRight ? 0.38 : -0.38) * w;
    await moveTo(clampTo(x, 2, 98), ty, gait);
    setFacingLeft(comingFromRight);
  };

  const begin = () => {
    action.current += 1;
    busy.current = true;
    stopMoves();
    return action.current;
  };
  const end = (id: number) => {
    if (action.current === id) busy.current = false;
  };

  // Le teckel se promène librement quand on ne joue pas avec lui
  const wander = useEffectEvent(async () => {
    if (busy.current || napping || brush || ball.s !== "rest" || drawer) return;
    const id = action.current;
    const r = Math.random();
    const zone: Zone = Math.random() < 0.18 ? L.garden : L.floor;
    if (r < 0.55) {
      await moveTo(rand(zone.x0, zone.x1), rand(zone.y0, zone.y1), Math.random() < 0.15 ? "run" : "walk");
    } else if (r < 0.78) {
      setPose("sit");
    } else if (r < 0.9) {
      setPose("hop");
      await sleep(1400);
      if (action.current === id) setPose("stand");
    } else {
      setPose("bark");
      await sleep(1100);
      if (action.current === id) setPose("stand");
    }
  });

  useEffect(() => {
    if (napping) return;
    const id = setInterval(() => void wander(), 5200);
    return () => clearInterval(id);
  }, [napping]);

  // Changement d'orientation : le teckel revient au centre
  useEffect(() => {
    stopMoves();
    dx.set(napping ? L.bed.x : L.home.x);
    dy.set(napping ? L.bed.y : L.home.y);
    queueMicrotask(() => setPose(napping ? "sleep" : "stand"));
  }, [L, dx, dy, napping]);

  useEffect(
    () => () => {
      if (petTimer.current) clearTimeout(petTimer.current);
      if (saveTimer.current) clearTimeout(saveTimer.current);
      controls.current.forEach((c) => c.stop());
    },
    [],
  );

  // ── Bonheur gagné en caresses / jeux (sauvegarde différée) ──
  const addHappiness = (n: number) => {
    pending.current += n;
    setBonus((b) => b + n);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      const gained = pending.current;
      if (!gained) return;
      pending.current = 0;
      const value = Math.min(100, happinessNow(dog, Date.now()) + gained);
      const at = new Date().toISOString();
      const { error } = await getSupabase().from("dachshunds").update({ happiness: value, last_petted_at: at }).eq("user_id", userId);
      if (!error) {
        patchDog({ happiness: value, last_petted_at: at });
        setBonus(0);
      }
    }, 1500);
  };

  const spawn = (x: number, y: number, kind: Particle["kind"]) => {
    const id = ++pid.current;
    setParticles((p) => [...p, { id, x, y, kind }]);
    setTimeout(() => setParticles((p) => p.filter((it) => it.id !== id)), 1100);
  };

  const toPct = (clientX: number, clientY: number) => {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: ((clientX - r.left) / r.width) * 100, y: ((clientY - r.top) / r.height) * 100 };
  };

  // ── Caresses et brossage ──
  const onDogPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" && e.buttons === 0) return;
    const s = stroke.current;
    if (!s.has) {
      s.x = e.clientX;
      s.y = e.clientY;
      s.has = true;
      return;
    }
    const d = Math.hypot(e.clientX - s.x, e.clientY - s.y);
    s.x = e.clientX;
    s.y = e.clientY;
    if (d > 80) return;
    s.dist += d;
    s.drag += d;
    if (napping) {
      if (s.dist > 260) {
        s.dist = 0;
        say(`Chut… ${dog.name} dort paisiblement. Il se réveillera à ta première bonne réponse au bureau d'étude 💤`);
      }
      return;
    }
    if (busy.current && pose !== "petted") return;
    if (pose !== "petted") {
      stopMoves();
      action.current += 1;
      setPose("petted");
      say(brush ? `Scritch scritch… ${dog.name} adore se faire brosser, son poil brille ✨` : PERSONA_PET[persona](dog.name));
    }
    if (petTimer.current) clearTimeout(petTimer.current);
    petTimer.current = setTimeout(() => setPose("stand"), 900);
    if (s.dist > (brush ? 90 : 110)) {
      s.dist = 0;
      const p = toPct(e.clientX, e.clientY);
      spawn(p.x, p.y, brush ? "sparkle" : "heart");
      sfx.heart();
      if (happiness < 100) addHappiness(brush ? 2 : 1);
    }
  };

  const onDogClick = (e: ReactMouseEvent) => {
    e.stopPropagation();
    if (brush) return;
    if (stroke.current.drag > 14) return;
    if (napping) {
      say(`${dog.name} ronfle doucement sous sa couverture… 💤`);
      return;
    }
    const id = begin();
    setPose("bark");
    sfx.bark();
    say(pick(PERSONA_BARK[persona](dog.name)));
    void sleep(1200).then(() => {
      if (action.current === id) setPose("stand");
      end(id);
    });
  };

  // ── Balle de tennis ──
  const takeBall = () => {
    if (napping) return say(`${dog.name} dort. On jouera à la balle après ta prochaine révision 🎾`);
    if (ball.s !== "rest") return;
    setBrush(false);
    setBall({ s: "held" });
    sfx.pop();
    say(`${dog.name} fixe la balle sans cligner des yeux… Clique n'importe où sur le sol pour la lancer !`);
  };

  const throwBall = async (tx: number, ty: number) => {
    const id = begin();
    const start = center(L.objects.ball);
    bx.set(start.x);
    by.set(start.y - L.objects.ball.h / 2);
    setBall({ s: "flying" });
    sfx.throwBall();
    say("Va chercher ! 🎾");
    const peak = Math.min(start.y, ty) - (portrait ? 14 : 22);
    animate(bx, tx, { duration: 0.6, ease: "easeOut" });
    await animate(by, [by.get(), peak, ty], { duration: 0.6, times: [0, 0.45, 1], ease: ["easeOut", "easeIn"] });
    if (action.current !== id) return;
    setBall({ s: "ground" });
    await snoutTo(tx, ty, "run");
    if (action.current !== id) return;
    setBall({ s: "mouth" });
    sfx.pop();
    const home = center(L.objects.basket);
    await moveTo(clampTo(home.x + (portrait ? -8 : 6), L.floor.x0, L.floor.x1), clampTo(home.y + 2, L.floor.y0, L.floor.y1), "run");
    if (action.current !== id) return;
    setPose("hop");
    setBall({ s: "rest" });
    addHappiness(3);
    say(`${dog.name} te rapporte la balle, la queue en hélice ! Bonheur +3 💕`);
    await sleep(1200);
    if (action.current === id) setPose("stand");
    end(id);
  };

  // ── Gamelle ──
  const feed = async (portions: 1 | 2) => {
    setDrawer(false);
    const cost = portions * 5;
    if (profile.kibbles < cost) return say("Plus assez de croquettes… Une petite balade TOEIC au bureau d'étude pour en gagner ? 🍪");
    if (hunger >= 100) return say(`${dog.name} a le ventre bien rond, il n'a plus faim !`);
    const id = begin();
    const { data, error } = await getSupabase().rpc("feed_dog", { p_portions: portions });
    if (error) {
      end(id);
      return say(friendlyError(error));
    }
    const res = data as { hunger: number; kibbles: number };
    setBowlFull(true);
    sfx.crunch();
    patchProfile({ kibbles: res.kibbles });
    if (!napping) {
      const b = center(L.objects.bowl);
      await snoutTo(b.x, b.y + 1, "run");
      setPose("eat");
      say("Crunch crunch crunch… 😋");
      sfx.crunch();
      await sleep(1300);
      sfx.crunch();
      await sleep(1200);
    } else {
      say(`Gamelle remplie ! ${dog.name} la dévorera à son réveil.`);
      await sleep(800);
    }
    setBowlFull(false);
    patchDog({ hunger: res.hunger, last_fed_at: new Date().toISOString() });
    tickNow();
    if (!napping && action.current === id) {
      setPose("hop");
      say(`Miam ! Ventre de ${dog.name} : ${res.hunger}/100. Merci pour les croquettes 💕`);
      await sleep(1100);
      if (action.current === id) setPose("stand");
    }
    end(id);
  };

  // ── Os enterrés ──
  const digBones = async () => {
    if (!dueBones) {
      return say(
        buried
          ? `${buried} os ${buried > 1 ? "sont enterrés" : "est enterré"} dans le jardin. ${dog.name} les déterrera demain : une erreur revue la veille, c'est un point gagné le jour J 🦴`
          : `Aucun os enterré pour l'instant. Chaque question ratée y sera cachée, puis ressortira le lendemain 🦴`,
      );
    }
    if (napping) {
      router.push("/balade/jouer?mode=bones");
      return;
    }
    const id = begin();
    const m = center(L.objects.mound);
    say(`${dog.name} a flairé ${dueBones} os ! Il creuse, il creuse… 🦴`);
    await snoutTo(m.x, m.y - L.objects.mound.h * 0.3, "run");
    if (action.current !== id) return;
    setPose("dig");
    for (let i = 0; i < 6; i++) {
      spawn(m.x + rand(-4, 4), m.y - L.objects.mound.h * 0.5, "dirt");
      await sleep(180);
    }
    end(id);
    router.push("/balade/jouer?mode=bones");
  };

  // ── Clic sur le sol ──
  const onStageClick = (e: ReactMouseEvent) => {
    const p = toPct(e.clientX, e.clientY);
    const inGarden = L.gardenX !== null ? p.x > L.gardenX : p.y > (L.gardenY ?? 100);
    const z = inGarden ? L.garden : L.floor;
    const onFloor = p.y >= L.wallBottom - 2;
    if (ball.s === "held") {
      if (!onFloor) return say("Vise plutôt le sol, sinon la balle finit dans le lustre 😅");
      void throwBall(clampTo(p.x, z.x0, z.x1), clampTo(p.y, z.y0, z.y1));
      return;
    }
    if (brush) {
      setBrush(false);
      return say("Tu reposes la brosse.");
    }
    if (napping || !onFloor) return;
    const id = begin();
    void moveTo(clampTo(p.x, z.x0, z.x1), clampTo(p.y, z.y0, z.y1), "walk").then(() => end(id));
  };

  const go = (href: string) => {
    sfx.open();
    router.push(href);
  };

  const expression: Expression = hunger < 25 ? "sad" : happiness > 70 ? "happy" : "neutral";
  const dogPose: Pose = napping ? "sleep" : pose;
  const notif = inbox.pendingBattles + inbox.friendRequests + inbox.barks.length;
  const O = L.objects;
  const z = (b: { y: number; h: number }) => Math.round(b.y + b.h);

  return (
    <div
      ref={stageRef}
      className={`fixed inset-0 select-none overflow-hidden ${brush || ball.s === "held" ? "cursor-none" : ""}`}
      onClick={onStageClick}
      onPointerMove={(e) => (brush || ball.s === "held") && setCursor(toPct(e.clientX, e.clientY))}
    >
      <RoomBackdrop layout={L} theme={dog.room_theme ?? "cosy"} night={night} />

      {/* Décor non interactif */}
      <Deco box={O.window} z={1}>
        <WindowArt theme={dog.room_theme ?? "cosy"} night={night} />
      </Deco>
      <Deco box={O.frame} z={1}>
        <FrameArt />
      </Deco>
      <Deco box={O.plant} z={z(O.plant)}>
        <PlantArt />
      </Deco>
      <Deco box={O.tree} z={z(O.tree)}>
        <TreeArt />
      </Deco>
      <Deco box={O.flowers} z={z(O.flowers)}>
        <FlowersArt />
      </Deco>
      {hasKennel && (
        <Deco box={O.kennel} z={z(O.kennel)}>
          <KennelArt />
        </Deco>
      )}
      <Deco box={O.basket} z={z(O.basket)}>
        <ToyBasketArt />
      </Deco>

      {/* Objets cliquables */}
      <Hotspot box={O.desk} z={z(O.desk)} label="Bureau d'étude" hint="S'entraîner au TOEIC" onActivate={() => go("/balade")}>
        <DeskArt />
      </Hotspot>
      <Hotspot box={O.wardrobe} z={z(O.wardrobe)} label="Armoire & panier" hint="Dressing et décor" onActivate={() => go("/dressing")}>
        <WardrobeArt />
      </Hotspot>
      <Hotspot box={O.bowl} z={z(O.bowl)} label="Gamelle" hint={`${Math.round(hunger)}/100`} onActivate={() => setDrawer(true)}>
        <BowlArt name={dog.name} full={bowlFull} />
      </Hotspot>
      {ball.s === "rest" && (
        <Hotspot box={O.ball} z={z(O.ball) + 2} label="Balle de tennis" hint="Lancer" onActivate={takeBall}>
          <BallArt />
        </Hotspot>
      )}
      {!brush && (
        <Hotspot
          box={O.brush}
          z={z(O.brush) + 2}
          label="Brosse"
          hint="Brosser"
          onActivate={() => {
            if (napping) return say(`${dog.name} dort. Le brossage attendra son réveil 💤`);
            setBall((b) => (b.s === "held" ? { s: "rest" } : b));
            setBrush(true);
            sfx.pop();
            say(`Glisse la brosse sur le dos de ${dog.name} 🪮`);
          }}
        >
          <BrushArt />
        </Hotspot>
      )}
      <Hotspot
        box={O.mound}
        z={z(O.mound)}
        label="Les Os à ronger"
        hint={dueBones ? `${dueBones} à déterrer` : `${buried} enterré${buried > 1 ? "s" : ""}`}
        badge={dueBones || null}
        onActivate={() => void digBones()}
      >
        <BoneMoundArt buried={buried} due={dueBones} />
      </Hotspot>
      <Hotspot box={O.gate} z={z(O.gate)} label="Portail du jardin" hint="Parc, Duo, Arène" badge={notif || null} onActivate={() => go("/parc")}>
        <GateArt flag={notif} />
      </Hotspot>

      {/* Balle en vol / au sol */}
      {(ball.s === "flying" || ball.s === "ground") && (
        <motion.div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-full"
          style={{ left: ballLeft, top: ballTop, zIndex: ballZ, width: `${O.ball.w}%` }}
          aria-hidden="true"
        >
          <motion.div animate={ball.s === "flying" ? { rotate: 360 } : { rotate: 0 }} transition={{ duration: 0.6 }}>
            <BallArt />
          </motion.div>
        </motion.div>
      )}

      {/* Le teckel */}
      <motion.div
        className="absolute touch-none"
        style={{ left, top, zIndex, scale: depth, width: `${L.dogW}%`, x: "-50%", y: "-93%", originX: 0.5, originY: 0.93, cursor: brush ? "none" : napping ? "default" : "grab" }}
        onPointerMove={onDogPointerMove}
        onPointerDown={() => {
          stroke.current.drag = 0;
        }}
        onPointerLeave={() => {
          stroke.current.has = false;
        }}
        onPointerUp={() => {
          stroke.current.has = false;
        }}
        onClick={onDogClick}
      >
        <DachshundEngine
          {...look}
          pose={dogPose}
          expression={expression}
          happiness={happiness}
          lookAtPointer={!napping}
          flip={facingLeft}
          className="w-full"
          title={`${dog.name}, ton teckel${napping ? " (endormi)" : ""}`}
        />
        {ball.s === "mouth" && (
          <div className="pointer-events-none absolute" style={{ left: facingLeft ? "2%" : "87%", top: "34%", width: "10%" }}>
            <BallArt />
          </div>
        )}
      </motion.div>

      {/* Particules : cœurs, étincelles, terre */}
      <AnimatePresence>
        {particles.map((p) => (
          <motion.span
            key={p.id}
            className="pointer-events-none absolute z-[200] text-2xl"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            initial={{ opacity: 1, y: 0, scale: 0.6, x: "-50%" }}
            animate={p.kind === "dirt" ? { opacity: 0, y: -40, x: `${rand(-120, 20)}%`, scale: 0.8 } : { opacity: 0, y: -60, scale: 1.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            aria-hidden="true"
          >
            {p.kind === "heart" ? "💗" : p.kind === "sparkle" ? "✨" : "🟤"}
          </motion.span>
        ))}
      </AnimatePresence>

      {/* Curseur : brosse ou balle en main */}
      {cursor && (brush || ball.s === "held") && (
        <div
          className="pointer-events-none absolute z-[300] -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${cursor.x}%`, top: `${cursor.y}%`, width: brush ? "min(14vw, 64px)" : "min(6vw, 30px)" }}
          aria-hidden="true"
        >
          {brush ? <BrushArt /> : <BallArt />}
        </div>
      )}

      <HUD hunger={hunger} happiness={happiness} />

      {/* Bulle de dialogue */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-3 sm:pb-5" onClick={(e) => e.stopPropagation()}>
        <AnimatePresence>
          {drawer ? (
            <KibbleDrawer key="drawer" kibbles={profile.kibbles} hunger={hunger} onFeed={(n) => void feed(n)} onClose={() => setDrawer(false)} />
          ) : (
            <DialogueBox
              key="dialogue"
              speaker={dog.name}
              text={line.text}
              actions={line.actions}
              hasMore={queue.length > 1}
              onNext={queue.length > 1 ? () => setQueue((q) => q.slice(1)) : undefined}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Deco({ box, z, children }: { box: { x: number; y: number; w: number; h: number }; z: number; children: React.ReactNode }) {
  return (
    <div className="pointer-events-none absolute" style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%`, zIndex: z }}>
      {children}
    </div>
  );
}

/** Le tiroir à croquettes, qui s'ouvre depuis la gamelle. */
function KibbleDrawer({
  kibbles,
  hunger,
  onFeed,
  onClose,
}: {
  kibbles: number;
  hunger: number;
  onFeed: (n: 1 | 2) => void;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ y: 120, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 120, opacity: 0 }}
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      className="drawer pointer-events-auto mx-auto flex w-full max-w-2xl flex-wrap items-center gap-4 rounded-[2rem] p-4 sm:p-5"
      role="dialog"
      aria-label="Tiroir à croquettes"
    >
      <svg viewBox="0 0 80 90" className="h-20 w-auto shrink-0" aria-hidden="true">
        <path d="M14 20 L66 20 L72 86 L8 86 Z" fill="#e08e76" />
        <path d="M14 20 Q40 6 66 20" fill="#c96f57" />
        <rect x="18" y="40" width="44" height="26" rx="6" fill="#fffdf9" />
        <text x="40" y="52" textAnchor="middle" fontSize="9" fontWeight="900" fill="#9e3f27">CROQ</text>
        <text x="40" y="62" textAnchor="middle" fontSize="9">🍪</text>
      </svg>
      <div className="min-w-0 flex-1">
        <p className="font-[family-name:var(--font-display)] text-lg font-bold">Le tiroir à croquettes</p>
        <p className="text-sm font-bold text-ink-soft">
          Il te reste <span className="text-ink">{kibbles} 🍪</span> · ventre à {Math.round(hunger)}/100. Une portion = 5 🍪 = +25.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" onClick={() => onFeed(1)} disabled={kibbles < 5} className="btn bg-caramel-strong px-4 py-2 text-sm text-ink">
            Verser 1 portion · 5 🍪
          </button>
          <button type="button" onClick={() => onFeed(2)} disabled={kibbles < 10} className="btn bg-caramel px-4 py-2 text-sm text-ink">
            2 portions · 10 🍪
          </button>
          <button type="button" onClick={onClose} className="btn bg-white px-4 py-2 text-sm text-ink">
            Refermer
          </button>
        </div>
      </div>
    </motion.div>
  );
}
