"use client";

import { getSupabase } from "./supabase";
import type { DogRow, DuoRow, FriendshipRow, ProfileRow } from "./game";

export type PublicProfile = Pick<
  ProfileRow,
  "id" | "username" | "target_score" | "streak_count" | "last_study_date" | "est_score" | "xp" | "created_at"
>;

export interface FriendView {
  friendship: FriendshipRow;
  profile: PublicProfile;
  dog: DogRow | null;
}

export interface Pack {
  friends: FriendView[];
  incoming: FriendView[];
  outgoing: FriendView[];
}

const PUBLIC_COLUMNS = "id, username, target_score, streak_count, last_study_date, est_score, xp, created_at";

export async function loadProfiles(ids: string[]): Promise<Record<string, { profile: PublicProfile; dog: DogRow | null }>> {
  if (!ids.length) return {};
  const sb = getSupabase();
  const [{ data: profiles }, { data: dogs }] = await Promise.all([
    sb.from("profiles").select(PUBLIC_COLUMNS).in("id", ids),
    sb.from("dachshunds").select("*").in("user_id", ids),
  ]);
  const out: Record<string, { profile: PublicProfile; dog: DogRow | null }> = {};
  for (const p of (profiles ?? []) as PublicProfile[]) {
    out[p.id] = { profile: p, dog: ((dogs ?? []) as DogRow[]).find((d) => d.user_id === p.id) ?? null };
  }
  return out;
}

export async function loadPack(userId: string): Promise<Pack> {
  const { data, error } = await getSupabase()
    .from("friendships")
    .select("*")
    .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`);
  if (error) throw error;
  const rows = (data ?? []) as FriendshipRow[];
  const other = (f: FriendshipRow) => (f.requester_id === userId ? f.addressee_id : f.requester_id);
  const people = await loadProfiles(rows.map(other));
  const views = rows
    .filter((f) => people[other(f)])
    .map((f) => ({ friendship: f, profile: people[other(f)].profile, dog: people[other(f)].dog }));
  return {
    friends: views.filter((v) => v.friendship.status === "accepted").sort((a, b) => a.profile.username.localeCompare(b.profile.username)),
    incoming: views.filter((v) => v.friendship.status === "pending" && v.friendship.addressee_id === userId),
    outgoing: views.filter((v) => v.friendship.status === "pending" && v.friendship.requester_id === userId),
  };
}

export async function loadDuo(userId: string): Promise<DuoRow | null> {
  const { data } = await getSupabase()
    .from("duo_goals")
    .select("*")
    .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
    .maybeSingle();
  return (data as DuoRow) ?? null;
}

/** Lundi de la semaine en cours (AAAA-MM-JJ, heure locale). */
export function currentWeekStart(d = new Date()): string {
  const day = (d.getDay() + 6) % 7;
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day);
  return `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, "0")}-${String(monday.getDate()).padStart(2, "0")}`;
}

export function inviteLink(username: string): string {
  if (typeof window === "undefined") return "";
  return `${window.location.origin}/invite?u=${encodeURIComponent(username)}`;
}
