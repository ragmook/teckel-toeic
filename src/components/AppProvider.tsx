"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { BarkRow, DogRow, ProfileRow } from "@/lib/game";

export type AppStatus = "loading" | "misconfigured" | "signedOut" | "noProfile" | "ready";

export interface Inbox {
  barks: (BarkRow & { from_username: string })[];
  pendingBattles: number;
  friendRequests: number;
}

export interface AppContextValue {
  status: AppStatus;
  userId: string | null;
  email: string | null;
  profile: ProfileRow | null;
  dog: DogRow | null;
  inbox: Inbox;
  refresh: () => Promise<void>;
  refreshInbox: () => Promise<void>;
  patchProfile: (p: Partial<ProfileRow>) => void;
  patchDog: (d: Partial<DogRow>) => void;
  signOut: () => Promise<void>;
}

const EMPTY_INBOX: Inbox = { barks: [], pendingBattles: 0, friendRequests: 0 };

/** Exporté pour le banc d'essai /dev (données factices). */
export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp doit être utilisé dans <AppProvider>");
  return ctx;
}

/** Variante pour les écrans qui ne s'affichent qu'une fois le teckel adopté. */
export function useReadyApp() {
  const app = useApp();
  if (!app.profile || !app.dog || !app.userId) throw new Error("Profil non chargé");
  return { ...app, profile: app.profile, dog: app.dog, userId: app.userId };
}

export default function AppProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AppStatus>("loading");
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [dog, setDog] = useState<DogRow | null>(null);
  const [inbox, setInbox] = useState<Inbox>(EMPTY_INBOX);
  const uidRef = useRef<string | null>(null);

  const loadInbox = useCallback(async (uid: string) => {
    const sb = getSupabase();
    const [barks, battles, requests] = await Promise.all([
      sb.from("barks").select("*").eq("to_id", uid).is("seen_at", null).order("created_at", { ascending: false }).limit(10),
      sb
        .from("battles")
        .select("id, mode, opponent_id, opponent_score, status, created_at")
        .eq("opponent_id", uid)
        .neq("status", "finished")
        .is("opponent_score", null),
      sb.from("friendships").select("id", { count: "exact", head: true }).eq("addressee_id", uid).eq("status", "pending"),
    ]);
    const barkRows = (barks.data ?? []) as BarkRow[];
    let names: Record<string, string> = {};
    if (barkRows.length) {
      const { data } = await sb
        .from("profiles")
        .select("id, username")
        .in("id", [...new Set(barkRows.map((b) => b.from_id))]);
      names = Object.fromEntries((data ?? []).map((p) => [p.id as string, p.username as string]));
    }
    const dayAgo = Date.now() - 86_400_000;
    const pending = (battles.data ?? []).filter(
      (b) => b.mode === "realtime" || Date.parse(b.created_at as string) > dayAgo,
    ).length;
    setInbox({
      barks: barkRows.map((b) => ({ ...b, from_username: names[b.from_id] ?? "un ami" })),
      pendingBattles: pending,
      friendRequests: requests.count ?? 0,
    });
  }, []);

  const load = useCallback(
    async (uid: string | null, mail: string | null) => {
      uidRef.current = uid;
      setUserId(uid);
      setEmail(mail);
      if (!uid) {
        setProfile(null);
        setDog(null);
        setInbox(EMPTY_INBOX);
        setStatus("signedOut");
        return;
      }
      const sb = getSupabase();
      const [{ data: p }, { data: d }] = await Promise.all([
        sb.from("profiles").select("*").eq("id", uid).maybeSingle(),
        sb.from("dachshunds").select("*").eq("user_id", uid).maybeSingle(),
      ]);
      if (uidRef.current !== uid) return;
      setProfile((p as ProfileRow) ?? null);
      setDog((d as DogRow) ?? null);
      setStatus(p && d ? "ready" : "noProfile");
      if (p) void loadInbox(uid);
    },
    [loadInbox],
  );

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      queueMicrotask(() => setStatus("misconfigured"));
      return;
    }
    const sb = getSupabase();
    let active = true;
    sb.auth.getSession().then(({ data }) => {
      if (active) void load(data.session?.user.id ?? null, data.session?.user.email ?? null);
    });
    const { data: sub } = sb.auth.onAuthStateChange((event, session) => {
      const uid = session?.user.id ?? null;
      if (event === "TOKEN_REFRESHED" && uid === uidRef.current) return;
      if (uid === uidRef.current && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      // Ne jamais appeler Supabase de manière synchrone dans ce callback
      setTimeout(() => void load(uid, session?.user.email ?? null), 0);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [load]);

  // Notifications en direct : défis reçus, woufs, demandes d'amis
  useEffect(() => {
    if (status !== "ready" || !userId) return;
    const sb = getSupabase();
    const channel = sb
      .channel(`inbox:${userId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "battles", filter: `opponent_id=eq.${userId}` }, () =>
        void loadInbox(userId),
      )
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "barks", filter: `to_id=eq.${userId}` }, () =>
        void loadInbox(userId),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "friendships", filter: `addressee_id=eq.${userId}` },
        () => void loadInbox(userId),
      )
      .subscribe();
    return () => {
      void sb.removeChannel(channel);
    };
  }, [status, userId, loadInbox]);

  const refresh = useCallback(async () => {
    await load(uidRef.current, email);
  }, [load, email]);

  const refreshInbox = useCallback(async () => {
    if (uidRef.current) await loadInbox(uidRef.current);
  }, [loadInbox]);

  const signOut = useCallback(async () => {
    await getSupabase().auth.signOut();
    await load(null, null);
  }, [load]);

  const value = useMemo<AppContextValue>(
    () => ({
      status,
      userId,
      email,
      profile,
      dog,
      inbox,
      refresh,
      refreshInbox,
      patchProfile: (p) => setProfile((prev) => (prev ? { ...prev, ...p } : prev)),
      patchDog: (d) => setDog((prev) => (prev ? { ...prev, ...d } : prev)),
      signOut,
    }),
    [status, userId, email, profile, dog, inbox, refresh, refreshInbox, signOut],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
