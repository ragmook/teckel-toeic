"use client";

import { useCallback, useEffect, useState } from "react";
import { useReadyApp } from "./AppProvider";
import { DuoPanel } from "./PackScreen";
import { Toast } from "./ui";
import type { DuoRow } from "@/lib/game";
import { loadDuo, loadPack, type Pack } from "@/lib/social";

/** Le sentier de la Promenade en duo : objectif hebdomadaire partagé. */
export default function DuoScreen() {
  const { userId } = useReadyApp();
  const [pack, setPack] = useState<Pack | null>(null);
  const [duo, setDuo] = useState<DuoRow | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const [p, d] = await Promise.all([loadPack(userId), loadDuo(userId)]);
    setPack(p);
    setDuo(d);
  }, [userId]);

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

  return (
    <div className="mx-auto max-w-xl">
      <DuoPanel duo={duo} pack={pack} onChange={() => void reload()} setToast={setToast} />
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
