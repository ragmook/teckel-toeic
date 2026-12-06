"use client";

import { getSupabase } from "./supabase";
import { battlePoints, type AnswerResult, type BattleRow } from "./game";
import { effectiveMs } from "./selection";

export const ASYNC_TTL_MS = 24 * 3600_000;

export function battleTotals(results: AnswerResult[]) {
  let score = 0;
  let correct = 0;
  let time = 0;
  for (const r of results) {
    score += battlePoints(r.correct, effectiveMs(r.part, r.ms));
    if (r.correct) correct += 1;
    time += r.ms;
  }
  return { score, correct, time };
}

export async function loadBattles(userId: string): Promise<BattleRow[]> {
  const { data, error } = await getSupabase()
    .from("battles")
    .select("*")
    .or(`challenger_id.eq.${userId},opponent_id.eq.${userId}`)
    .order("created_at", { ascending: false })
    .limit(40);
  if (error) throw error;
  return (data ?? []) as BattleRow[];
}

export async function loadBattle(id: string): Promise<BattleRow | null> {
  const { data } = await getSupabase().from("battles").select("*").eq("id", id).maybeSingle();
  return (data as BattleRow) ?? null;
}

export function isExpired(b: BattleRow, now: number): boolean {
  return b.mode === "async" && b.status !== "finished" && now - Date.parse(b.created_at) > ASYNC_TTL_MS;
}

export function formatMs(ms: number | null): string {
  if (ms === null) return "—";
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function sideOf(b: BattleRow, userId: string) {
  const me = b.challenger_id === userId ? "challenger" : "opponent";
  const mine = me === "challenger"
    ? { score: b.challenger_score, correct: b.challenger_correct, time: b.challenger_time_ms }
    : { score: b.opponent_score, correct: b.opponent_correct, time: b.opponent_time_ms };
  const theirs = me === "challenger"
    ? { score: b.opponent_score, correct: b.opponent_correct, time: b.opponent_time_ms }
    : { score: b.challenger_score, correct: b.challenger_correct, time: b.challenger_time_ms };
  const otherId = me === "challenger" ? b.opponent_id : b.challenger_id;
  return { me, mine, theirs, otherId };
}
