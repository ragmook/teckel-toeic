"use client";

import { getSupabase } from "./supabase";
import {
  computeRewards,
  mergeStats,
  nextLocalMidnight,
  toISODate,
  updateEstimate,
  type AnswerResult,
  type BoneRow,
  type ProfileRow,
  type Rewards,
} from "./game";

export interface SessionSaveResult {
  streak: number;
  total: number;
  correct: number;
  new_bones: number;
  crunched: number;
  duo_completed: boolean;
}

/** Tous les os (enterrés, en cours, croqués). */
export async function loadBones(userId: string): Promise<BoneRow[]> {
  const { data, error } = await getSupabase()
    .from("wrong_questions")
    .select("id, question_id, next_review_at, mastery_level, created_at")
    .eq("user_id", userId)
    .order("next_review_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as BoneRow[];
}

export function dueBoneIds(bones: BoneRow[], now: number): string[] {
  return bones.filter((b) => b.mastery_level < 2 && Date.parse(b.next_review_at) <= now).map((b) => b.question_id);
}

/** Enregistre une session : XP, croquettes, série, os à ronger et promenade en duo. */
export async function saveSession(
  profile: ProfileRow,
  results: AnswerResult[],
  maxCombo: number,
  completed: boolean,
): Promise<{ saved: SessionSaveResult; rewards: Rewards; est: number }> {
  const rewards = computeRewards(results, maxCombo, completed);
  const stats = mergeStats(profile.stats ?? {}, results, results.map((r) => r.exerciseId), maxCombo);
  const est = updateEstimate(profile.est_score, results);
  const { data, error } = await getSupabase().rpc("finish_session", {
    p_today: toISODate(new Date()),
    p_next_day: nextLocalMidnight(),
    p_results: results.map((r) => ({ q: r.questionId, c: r.correct })),
    p_kibbles: rewards.kibbles,
    p_xp: rewards.xp,
    p_stats: stats,
    p_est_score: est,
  });
  if (error) throw error;
  return { saved: data as SessionSaveResult, rewards, est };
}
