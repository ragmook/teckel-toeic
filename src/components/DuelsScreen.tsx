"use client";

import { Clock, Radio, Swords, Trophy, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useReadyApp } from "./AppProvider";
import Dachshund from "./Dachshund";
import { SectionTitle, Toast } from "./ui";
import { useNow } from "@/hooks/useNow";
import { formatMs, isExpired, loadBattles, sideOf } from "@/lib/battles";
import { friendlyError, type BattleRow } from "@/lib/game";
import { pickBattleQuestions } from "@/lib/selection";
import { loadPack, type FriendView } from "@/lib/social";
import { getSupabase } from "@/lib/supabase";

export default function DuelsScreen() {
  const { userId, profile, dog, inbox } = useReadyApp();
  const params = useSearchParams();
  const router = useRouter();
  const now = useNow();
  const [friends, setFriends] = useState<FriendView[] | null>(null);
  const [battles, setBattles] = useState<BattleRow[]>([]);
  const [rival, setRival] = useState(params.get("ami") ?? "");
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([loadPack(userId), loadBattles(userId)])
      .then(([p, b]) => {
        if (!alive) return;
        setFriends(p.friends);
        setBattles(b);
      })
      .catch(() => alive && setFriends([]));
    return () => {
      alive = false;
    };
  }, [userId, inbox.pendingBattles]);

  const name = (id: string) => friends?.find((f) => f.profile.id === id)?.profile.username ?? "un ami";
  const rivalView = friends?.find((f) => f.profile.id === rival);

  const startLive = async () => {
    if (!rival) return;
    setBusy(true);
    const { data, error } = await getSupabase().rpc("create_live_battle", {
      p_opponent: rival,
      p_question_ids: pickBattleQuestions(profile.est_score),
    });
    setBusy(false);
    if (error) return setToast(friendlyError(error));
    router.push(`/arene?id=${data as string}`);
  };

  const remove = async (b: BattleRow) => {
    const { error } = await getSupabase().from("battles").delete().eq("id", b.id);
    if (error) return setToast(friendlyError(error));
    setBattles((list) => list.filter((x) => x.id !== b.id));
  };

  const toPlay = battles.filter(
    (b) => b.opponent_id === userId && b.status !== "finished" && b.opponent_score === null && (b.mode === "realtime" || !isExpired(b, now)),
  );
  const waiting = battles.filter((b) => b.challenger_id === userId && b.status !== "finished");
  const expired = battles.filter((b) => b.opponent_id === userId && b.mode === "async" && isExpired(b, now));
  const finished = battles.filter((b) => b.status === "finished");
  const wins = finished.filter((b) => b.winner_id === userId).length;

  return (
    <div className="space-y-5">
      <section className="card overflow-hidden">
        <div className="flex items-end justify-center gap-2 bg-gradient-to-b from-terracotta-soft to-cream px-4 pt-6">
          <span className="w-40 sm:w-56">
            <Dachshund coat={dog.coat_type} mood="attack" accessories={dog.equipped_accessories.filter((a) => a !== "kennel")} className="w-full" />
          </span>
          <span className="pb-10 font-[family-name:var(--font-display)] text-3xl font-bold text-terracotta-ink">VS</span>
          <span className="w-40 sm:w-56">
            {rivalView?.dog ? (
              <Dachshund coat={rivalView.dog.coat_type} mood="idle" flip accessories={rivalView.dog.equipped_accessories.filter((a) => a !== "kennel")} className="w-full" />
            ) : (
              <span className="flex aspect-[33/20] items-center justify-center text-5xl opacity-40">❔</span>
            )}
          </span>
        </div>
        <div className="space-y-4 p-5">
          <SectionTitle icon={<Swords className="h-5 w-5 text-terracotta-ink" aria-hidden="true" />}>Teckel Battles</SectionTitle>
          {friends && friends.length === 0 ? (
            <p className="text-sm text-ink-soft">
              Ajoute d&apos;abord un ami dans la <Link href="/meute" className="font-bold underline">Meute</Link> pour le défier.
            </p>
          ) : (
            <>
              <label className="block">
                <span className="mb-1 block text-sm font-extrabold">Adversaire</span>
                <select value={rival} onChange={(e) => setRival(e.target.value)} className="field">
                  <option value="">Choisir un ami…</option>
                  {(friends ?? []).map((f) => (
                    <option key={f.profile.id} value={f.profile.id}>
                      @{f.profile.username}
                      {f.dog ? ` (${f.dog.name})` : ""}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <Link
                  href={rival ? `/duel?ami=${rival}` : "#"}
                  aria-disabled={!rival}
                  onClick={(e) => !rival && e.preventDefault()}
                  className={`card flex flex-col gap-1 p-4 ${rival ? "hover:-translate-y-0.5" : "pointer-events-none opacity-50"} transition`}
                >
                  <span className="flex items-center gap-2 font-black">
                    <Clock className="h-5 w-5 text-caramel-ink" aria-hidden="true" /> Défi asynchrone
                  </span>
                  <span className="text-sm text-ink-soft">
                    Tu joues 10 questions chronométrées maintenant ; ton ami a 24 h pour faire mieux sur les mêmes.
                  </span>
                </Link>
                <button
                  type="button"
                  disabled={!rival || busy}
                  onClick={() => void startLive()}
                  className="card flex flex-col gap-1 p-4 text-left transition hover:-translate-y-0.5 disabled:opacity-50"
                >
                  <span className="flex items-center gap-2 font-black">
                    <Radio className="h-5 w-5 text-terracotta-ink" aria-hidden="true" /> Arène live
                  </span>
                  <span className="text-sm text-ink-soft">
                    Face à face en direct : chaque bonne réponse rapide lance une attaque et fait baisser l&apos;endurance adverse.
                  </span>
                </button>
              </div>
              <p className="text-xs text-ink-soft">
                Points : 10 par bonne réponse + bonus de rapidité (jusqu&apos;à +5). Victoire : +10 🍪 et +25 XP. Les questions
                ratées vont aussi dans tes os à ronger.
              </p>
            </>
          )}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-5">
          <SectionTitle icon={<Zap className="h-5 w-5 text-terracotta-ink" aria-hidden="true" />}>Défis reçus</SectionTitle>
          {toPlay.length === 0 ? (
            <p className="text-sm text-ink-soft">Aucun défi en attente.</p>
          ) : (
            <ul className="space-y-2">
              {toPlay.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-terracotta-soft p-3">
                  <span className="flex-1 text-sm font-bold">
                    @{name(b.challenger_id)}{" "}
                    {b.mode === "realtime" ? (
                      "t'attend dans l'arène live !"
                    ) : (
                      <>
                        a fait <strong>{b.challenger_score} pts</strong> ({b.challenger_correct}/{b.question_ids.length} en{" "}
                        {formatMs(b.challenger_time_ms)}). À toi !
                      </>
                    )}
                  </span>
                  <Link
                    href={b.mode === "realtime" ? `/arene?id=${b.id}` : `/duel?id=${b.id}`}
                    className="btn bg-terracotta-strong px-4 py-2 text-sm text-ink"
                  >
                    {b.mode === "realtime" ? "Rejoindre" : "Relever le défi"}
                  </Link>
                  <button type="button" onClick={() => void remove(b)} className="text-xs font-bold text-ink-soft underline">
                    Refuser
                  </button>
                </li>
              ))}
            </ul>
          )}
          {waiting.length > 0 && (
            <>
              <p className="mb-2 mt-4 text-sm font-black">Mes défis envoyés</p>
              <ul className="space-y-2">
                {waiting.map((b) => (
                  <li key={b.id} className="flex items-center gap-2 rounded-2xl bg-cream p-3 text-sm">
                    <span className="flex-1 font-bold">
                      @{name(b.opponent_id)} ·{" "}
                      {b.mode === "realtime"
                        ? "arène live en attente"
                        : isExpired(b, now)
                          ? "expiré (24 h)"
                          : `ton score : ${b.challenger_score} pts`}
                    </span>
                    {b.mode === "realtime" && (
                      <Link href={`/arene?id=${b.id}`} className="font-bold text-terracotta-ink underline">
                        Retourner à l&apos;arène
                      </Link>
                    )}
                    <button type="button" onClick={() => void remove(b)} className="text-xs font-bold text-ink-soft underline">
                      Annuler
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          {expired.length > 0 && <p className="mt-3 text-xs text-ink-soft">{expired.length} défi(s) expiré(s) non joué(s).</p>}
        </section>

        <section className="card p-5">
          <SectionTitle
            icon={<Trophy className="h-5 w-5 text-caramel-ink" aria-hidden="true" />}
            aside={
              <span className="rounded-full bg-caramel-soft px-3 py-1 text-xs font-black text-caramel-ink">
                {wins} victoire{wins > 1 ? "s" : ""} / {finished.length}
              </span>
            }
          >
            Historique
          </SectionTitle>
          {finished.length === 0 ? (
            <p className="text-sm text-ink-soft">Tes duels terminés apparaîtront ici.</p>
          ) : (
            <ul className="space-y-2">
              {finished.slice(0, 12).map((b) => {
                const s = sideOf(b, userId);
                const won = b.winner_id === userId;
                const draw = b.winner_id === null;
                return (
                  <li key={b.id} className="flex items-center gap-2 rounded-2xl bg-cream px-3 py-2 text-sm">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-black ${
                        draw ? "bg-lavender-soft text-lavender-ink" : won ? "bg-meadow text-meadow-ink" : "bg-rose-soft text-rose-ink"
                      }`}
                    >
                      {draw ? "Égalité" : won ? "Victoire" : "Défaite"}
                    </span>
                    <span className="flex-1 font-bold">
                      vs @{name(s.otherId)} {b.mode === "realtime" ? "· live" : ""}
                    </span>
                    <span className="font-black tabular-nums">
                      {s.mine.score} – {s.theirs.score}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
