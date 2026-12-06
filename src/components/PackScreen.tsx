"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check, Copy, Flame, Megaphone, Swords, Target, UserPlus, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useReadyApp } from "./AppProvider";
import Dachshund from "./Dachshund";
import { Meter, SectionTitle, Toast } from "./ui";
import { useToday } from "@/hooks/useLocalStorage";
import { friendlyError, isNapping, liveStreak, studiedToday, toISODate, type AccessoryId, type Coat, type DuoRow } from "@/lib/game";
import { useNow } from "@/hooks/useNow";
import { currentWeekStart, inviteLink, loadDuo, loadPack, type FriendView, type Pack } from "@/lib/social";
import { getSupabase } from "@/lib/supabase";

interface Walker {
  key: string;
  name: string;
  username: string;
  coat: Coat;
  accessories: AccessoryId[];
  streak: number;
  target: number;
  studied: boolean;
  napping: boolean;
  me: boolean;
}

/** Le Parc des Teckels : ton teckel se promène avec ceux de tes amis. */
function Park({ walkers }: { walkers: Walker[] }) {
  const reduce = useReducedMotion();
  return (
    <div className="relative h-[300px] overflow-hidden rounded-3xl bg-gradient-to-b from-[#dff1ff] via-meadow-soft to-meadow sm:h-[340px]">
      <span className="absolute left-[6%] top-[6%] text-4xl" aria-hidden="true">
        ☁️
      </span>
      <span className="absolute right-[14%] top-[10%] text-3xl" aria-hidden="true">
        ☁️
      </span>
      <span className="absolute bottom-[42%] left-[2%] text-6xl" aria-hidden="true">
        🌳
      </span>
      <span className="absolute bottom-[40%] right-[3%] text-5xl" aria-hidden="true">
        🌳
      </span>
      <span className="absolute bottom-[44%] left-[44%] text-3xl" aria-hidden="true">
        🌷
      </span>
      <div className="absolute inset-x-0 bottom-0 h-[48%] bg-meadow-strong/40" />
      <div className="absolute inset-x-[8%] bottom-[10%] h-[22%] rounded-[50%] bg-caramel/60" aria-hidden="true" />
      {walkers.map((w, i) => {
        const lane = walkers.length > 1 ? i / (walkers.length - 1) : 0.5;
        const bottom = 6 + lane * 26;
        const dur = 14 + ((i * 7) % 9);
        const from = 4 + ((i * 23) % 30);
        const to = 58 + ((i * 17) % 22);
        return (
          <motion.div
            key={w.key}
            className="absolute w-[34%] max-w-[190px] sm:w-[22%]"
            style={{ bottom: `${bottom}%`, zIndex: 50 - Math.round(bottom) }}
            initial={{ left: `${from}%` }}
            animate={
              reduce || w.napping
                ? { left: `${from + 6}%` }
                : { left: [`${from}%`, `${to}%`, `${to}%`, `${from}%`, `${from}%`], scaleX: [1, 1, -1, -1, 1] }
            }
            transition={{ duration: dur, repeat: Infinity, ease: "easeInOut", times: [0, 0.45, 0.5, 0.95, 1] }}
          >
            <Dachshund
              coat={w.coat}
              mood={w.napping ? "sleeping" : w.studied ? "happy" : "idle"}
              accessories={w.accessories.filter((a) => a !== "kennel")}
              className="w-full"
              title={`${w.name}, le teckel de ${w.me ? "toi" : `@${w.username}`}`}
            />
            <motion.div
              className="mx-auto -mt-1 w-fit rounded-full bg-white/90 px-2 py-0.5 text-center text-[11px] font-black shadow-pop-sm"
              animate={reduce || w.napping ? {} : { scaleX: [1, 1, -1, -1, 1] }}
              transition={{ duration: dur, repeat: Infinity, ease: "easeInOut", times: [0, 0.45, 0.5, 0.95, 1] }}
            >
              {w.name} {w.me && "(toi)"}
              <span className="ml-1 text-terracotta-ink">🔥{w.streak}</span>
              <span className="ml-1 text-caramel-ink">🎯{w.target}</span>
              {w.studied && <span className="ml-1">✅</span>}
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
}

export default function PackScreen() {
  const { profile, dog, userId, refreshInbox } = useReadyApp();
  const today = useToday();
  const now = useNow();
  const [pack, setPack] = useState<Pack | null>(null);
  const [duo, setDuo] = useState<DuoRow | null>(null);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    const [p, d] = await Promise.all([loadPack(userId), loadDuo(userId)]);
    setPack(p);
    setDuo(d);
    void refreshInbox();
  }, [refreshInbox, userId]);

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

  const addFriend = async (e: FormEvent) => {
    e.preventDefault();
    const name = search.trim().toLowerCase().replace(/^@/, "");
    if (!name) return;
    setBusy(true);
    const { data, error } = await getSupabase().rpc("send_friend_request", { p_username: name });
    setBusy(false);
    if (error) return setToast(friendlyError(error));
    const msg: Record<string, string> = {
      requested: `Demande envoyée à @${name} 🐾`,
      accepted: `Vous êtes maintenant amis avec @${name} !`,
      already_friends: `@${name} fait déjà partie de ta meute.`,
      already_requested: `Ta demande à @${name} est déjà en attente.`,
    };
    setToast(msg[data as string] ?? "C'est fait !");
    setSearch("");
    void reload();
  };

  const respond = async (v: FriendView, accept: boolean) => {
    const sb = getSupabase();
    const { error } = accept
      ? await sb.from("friendships").update({ status: "accepted" }).eq("id", v.friendship.id)
      : await sb.from("friendships").delete().eq("id", v.friendship.id);
    if (error) return setToast(friendlyError(error));
    setToast(accept ? `@${v.profile.username} rejoint ta meute 🐕` : "Demande retirée.");
    void reload();
  };

  const bark = async (v: FriendView) => {
    const { error } = await getSupabase().rpc("send_bark", { p_friend: v.profile.id, p_today: toISODate(new Date()) });
    if (error) return setToast(friendlyError(error));
    setToast(`Wouf ! @${v.profile.username} le verra à sa prochaine connexion 🐕‍🦺`);
    void reload();
  };

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink(profile.username));
      setToast("Lien d'invitation copié !");
    } catch {
      setToast(inviteLink(profile.username));
    }
  };

  const walkers: Walker[] = [
    {
      key: "me",
      name: dog.name,
      username: profile.username,
      coat: dog.coat_type,
      accessories: dog.equipped_accessories,
      streak: liveStreak(profile, today),
      target: profile.target_score,
      studied: studiedToday(profile, today),
      napping: isNapping(profile, today),
      me: true,
    },
    ...(pack?.friends ?? [])
      .filter((f) => f.dog)
      .slice(0, 5)
      .map((f) => ({
        key: f.profile.id,
        name: f.dog!.name,
        username: f.profile.username,
        coat: f.dog!.coat_type,
        accessories: f.dog!.equipped_accessories,
        streak: liveStreak(f.profile, today),
        target: f.profile.target_score,
        studied: studiedToday(f.profile, today),
        napping: isNapping(f.profile, today),
        me: false,
      })),
  ];

  return (
    <div className="space-y-5">
      <section className="card p-4 sm:p-5">
        <SectionTitle>🌳 Le Parc des Teckels</SectionTitle>
        <Park walkers={walkers} />
        {pack && pack.friends.length === 0 && (
          <p className="mt-3 text-sm text-ink-soft">
            {dog.name} se promène tout seul pour l&apos;instant. Invite tes amis pour qu&apos;ils viennent jouer au parc !
          </p>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <section className="card p-5">
          <SectionTitle>🐕 Ma meute ({pack?.friends.length ?? 0})</SectionTitle>
          {!pack ? (
            <p className="text-sm text-ink-soft">Chargement…</p>
          ) : pack.friends.length === 0 ? (
            <p className="text-sm text-ink-soft">Aucun ami pour l&apos;instant.</p>
          ) : (
            <ul className="space-y-3">
              {pack.friends.map((f) => {
                const studied = studiedToday(f.profile, today);
                const barkedToday =
                  !!f.friendship.last_bark_at && now - Date.parse(f.friendship.last_bark_at) < 20 * 3600_000;
                return (
                  <li key={f.profile.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-cream p-3">
                    {f.dog && (
                      <span className="w-20 shrink-0">
                        <Dachshund
                          coat={f.dog.coat_type}
                          mood={studied ? "happy" : "idle"}
                          accessories={f.dog.equipped_accessories.filter((a) => a !== "kennel")}
                          className="w-full"
                        />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-black">
                        @{f.profile.username}
                        {f.dog && <span className="font-semibold text-ink-soft"> · {f.dog.name}</span>}
                      </p>
                      <p className="flex flex-wrap gap-x-3 text-xs font-bold text-ink-soft">
                        <span className="inline-flex items-center gap-0.5">
                          <Flame className="h-3.5 w-3.5 text-terracotta-strong" aria-hidden="true" />
                          {liveStreak(f.profile, today)} j
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <Target className="h-3.5 w-3.5" aria-hidden="true" /> objectif {f.profile.target_score}
                        </span>
                        <span>{studied ? "✅ a révisé aujourd'hui" : "pas encore révisé aujourd'hui"}</span>
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      {!studied && (
                        <button
                          type="button"
                          onClick={() => void bark(f)}
                          disabled={barkedToday}
                          className="btn bg-terracotta px-3 py-1.5 text-xs text-terracotta-ink"
                          title="Envoyer un Wouf de rappel"
                        >
                          <Megaphone className="h-4 w-4" aria-hidden="true" /> {barkedToday ? "Wouf envoyé" : "Wouf !"}
                        </button>
                      )}
                      <Link
                        href={`/duels?ami=${f.profile.id}`}
                        className="btn bg-lavender-soft px-3 py-1.5 text-xs text-lavender-ink"
                      >
                        <Swords className="h-4 w-4" aria-hidden="true" /> Défier
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="space-y-5">
          <section className="card space-y-3 p-5">
            <SectionTitle icon={<UserPlus className="h-5 w-5 text-caramel-ink" aria-hidden="true" />}>Ajouter un ami</SectionTitle>
            <form onSubmit={addFriend} className="flex gap-2">
              <label className="sr-only" htmlFor="friend-search">
                Pseudo de ton ami
              </label>
              <input
                id="friend-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="@pseudo"
                className="field"
                autoCapitalize="none"
              />
              <button type="submit" disabled={busy || !search.trim()} className="btn bg-caramel-strong px-4 text-ink">
                Ajouter
              </button>
            </form>
            <button type="button" onClick={() => void copyInvite()} className="btn w-full bg-white py-2 text-sm text-ink">
              <Copy className="h-4 w-4" aria-hidden="true" /> Copier mon lien d&apos;invitation
            </button>
            <p className="text-xs text-ink-soft">Ton pseudo : @{profile.username}</p>

            {pack && pack.incoming.length > 0 && (
              <div className="space-y-2 pt-2">
                <p className="text-sm font-black">Demandes reçues</p>
                {pack.incoming.map((v) => (
                  <div key={v.friendship.id} className="flex items-center gap-2 rounded-2xl bg-meadow-soft px-3 py-2">
                    <span className="flex-1 font-bold">
                      @{v.profile.username}
                      {v.dog && <span className="text-ink-soft"> · {v.dog.name}</span>}
                    </span>
                    <button
                      type="button"
                      onClick={() => void respond(v, true)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-meadow-strong"
                      aria-label={`Accepter @${v.profile.username}`}
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void respond(v, false)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-white"
                      aria-label={`Refuser @${v.profile.username}`}
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {pack && pack.outgoing.length > 0 && (
              <div className="space-y-2 pt-2">
                <p className="text-sm font-black">En attente</p>
                {pack.outgoing.map((v) => (
                  <div key={v.friendship.id} className="flex items-center gap-2 rounded-2xl bg-cream px-3 py-2 text-sm">
                    <span className="flex-1 font-bold">@{v.profile.username}</span>
                    <button type="button" onClick={() => void respond(v, false)} className="font-bold text-ink-soft underline">
                      Annuler
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <DuoPanel duo={duo} pack={pack} onChange={() => void reload()} setToast={setToast} />
        </div>
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}

const DUO_TARGETS = [100, 150, 200, 300];

function DuoPanel({
  duo,
  pack,
  onChange,
  setToast,
}: {
  duo: DuoRow | null;
  pack: Pack | null;
  onChange: () => void;
  setToast: (m: string) => void;
}) {
  const { userId, dog } = useReadyApp();
  const [partner, setPartner] = useState("");
  const [target, setTarget] = useState(150);
  const partnerView = duo ? pack?.friends.find((f) => f.profile.id === (duo.user1_id === userId ? duo.user2_id : duo.user1_id)) : null;
  const thisWeek = currentWeekStart();
  const progress = duo && duo.week_start === thisWeek ? duo.current_progress : 0;
  const reached = duo && duo.week_start === thisWeek && duo.reward_unlocked;

  const create = async () => {
    if (!partner) return;
    const { error } = await getSupabase().rpc("create_duo", { p_partner: partner, p_target: target, p_today: toISODate(new Date()) });
    if (error) return setToast(friendlyError(error));
    setToast("Promenade en duo lancée ! 🐾🐾");
    onChange();
  };

  const leave = async () => {
    if (!duo || !window.confirm("Arrêter la promenade en duo ? La progression de la semaine sera perdue.")) return;
    const { error } = await getSupabase().from("duo_goals").delete().eq("id", duo.id);
    if (error) return setToast(friendlyError(error));
    onChange();
  };

  return (
    <section className="card space-y-3 p-5">
      <SectionTitle>🐾🐾 Promenade en duo</SectionTitle>
      {duo ? (
        <>
          <div className="flex items-center justify-center gap-1">
            <span className="w-28">
              <Dachshund coat={dog.coat_type} mood="happy" accessories={dog.equipped_accessories.filter((a) => a !== "kennel")} className="w-full" />
            </span>
            <span className="text-2xl" aria-hidden="true">
              💞
            </span>
            {partnerView?.dog && (
              <span className="w-28">
                <Dachshund
                  coat={partnerView.dog.coat_type}
                  mood="happy"
                  flip
                  accessories={partnerView.dog.equipped_accessories.filter((a) => a !== "kennel")}
                  className="w-full"
                />
              </span>
            )}
          </div>
          <p className="text-center text-sm font-bold">
            Avec @{partnerView?.profile.username ?? "ton binôme"} : {progress} / {duo.weekly_target} bonnes réponses cette semaine
          </p>
          <Meter value={progress / duo.weekly_target} label={`Objectif duo : ${progress} sur ${duo.weekly_target}`} tone="lavender" height="h-4" />
          <p className="text-xs text-ink-soft">
            {reached
              ? "🧣 Objectif atteint ! L'écharpe duo assortie est débloquée dans le dressing de vos deux teckels."
              : "Chaque bonne réponse de l'un ou de l'autre fait avancer la jauge. Objectif atteint = écharpe duo assortie + 30 croquettes chacun."}
          </p>
          <button type="button" onClick={() => void leave()} className="text-xs font-bold text-ink-soft underline">
            Arrêter la promenade en duo
          </button>
        </>
      ) : !pack || pack.friends.length === 0 ? (
        <p className="text-sm text-ink-soft">Ajoute un ami pour vous fixer un objectif commun chaque semaine.</p>
      ) : (
        <>
          <p className="text-sm text-ink-soft">
            Formez un binôme et visez ensemble un nombre de bonnes réponses dans la semaine. À la clé : une écharpe assortie pour vos
            deux teckels.
          </p>
          <label className="block">
            <span className="mb-1 block text-sm font-extrabold">Mon binôme</span>
            <select value={partner} onChange={(e) => setPartner(e.target.value)} className="field">
              <option value="">Choisir un ami…</option>
              {pack.friends.map((f) => (
                <option key={f.profile.id} value={f.profile.id}>
                  @{f.profile.username}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Objectif hebdomadaire">
            {DUO_TARGETS.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={target === t}
                onClick={() => setTarget(t)}
                className={`rounded-full px-3 py-1 text-sm font-black ${target === t ? "bg-lavender-strong" : "bg-cream"}`}
              >
                {t}
              </button>
            ))}
          </div>
          <button type="button" disabled={!partner} onClick={() => void create()} className="btn w-full bg-lavender-strong text-ink">
            Lancer la promenade en duo
          </button>
        </>
      )}
    </section>
  );
}
