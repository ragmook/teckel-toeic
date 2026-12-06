"use client";

import { Check, Lock } from "lucide-react";
import { useState } from "react";
import { useReadyApp } from "./AppProvider";
import Dachshund from "./Dachshund";
import { DogBubble, Kibbles, Meter, SectionTitle, Toast } from "./ui";
import { ACCESSORIES, ACCESSORY_BY_ID, friendlyError, toggleEquip, type AccessoryId } from "@/lib/game";
import { getSupabase } from "@/lib/supabase";

export default function DressingScreen() {
  const { profile, dog, userId, patchDog, patchProfile } = useReadyApp();
  const [busy, setBusy] = useState<AccessoryId | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [message, setMessage] = useState(
    `Bienvenue au dressing ! Chaque croquette gagnée en révisant peut devenir un accessoire pour ${dog.name}.`,
  );
  const [preview, setPreview] = useState<AccessoryId | null>(null);

  const owned = new Set(dog.unlocked_accessories);
  const equipped = dog.equipped_accessories;
  const previewSet = preview && !equipped.includes(preview) ? toggleEquip(equipped, preview) : equipped;

  const buy = async (id: AccessoryId) => {
    setBusy(id);
    const { data, error } = await getSupabase().rpc("buy_accessory", { p_item: id });
    setBusy(null);
    if (error) {
      setMessage(friendlyError(error));
      return;
    }
    patchProfile({ kibbles: (data as { kibbles: number }).kibbles });
    patchDog({ unlocked_accessories: [...dog.unlocked_accessories, id] });
    setMessage(`Waouh, ${ACCESSORY_BY_ID[id].label.toLowerCase()} ! ${dog.name} se dandine de joie 😍`);
    await equip(id, [...dog.unlocked_accessories, id]);
  };

  const equip = async (id: AccessoryId, unlocked = dog.unlocked_accessories) => {
    const next = toggleEquip(equipped, id);
    const prev = equipped;
    patchDog({ equipped_accessories: next, unlocked_accessories: unlocked });
    const { error } = await getSupabase().from("dachshunds").update({ equipped_accessories: next }).eq("user_id", userId);
    if (error) {
      patchDog({ equipped_accessories: prev });
      setToast(friendlyError(error));
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
      <section className="card space-y-4 p-5 lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-3xl bg-gradient-to-b from-rose-soft to-cream p-4">
          <Dachshund
            coat={dog.coat_type}
            mood="happy"
            accessories={previewSet.filter((a) => a !== "kennel")}
            className="mx-auto w-full max-w-sm"
          />
          {previewSet.includes("kennel") && (
            <p className="text-center text-sm font-bold text-ink-soft">🏠 Niche décorée installée dans sa maison</p>
          )}
        </div>
        <DogBubble coat={dog.coat_type} mood="excited" message={message} size="w-16" />
        <p className="flex items-center justify-between rounded-2xl bg-caramel-soft px-4 py-3 font-extrabold text-caramel-ink">
          Mes croquettes <Kibbles n={profile.kibbles} className="text-lg" />
        </p>
      </section>

      <section>
        <SectionTitle>Dressing & Niche</SectionTitle>
        <ul className="grid gap-3 sm:grid-cols-2">
          {ACCESSORIES.map((a) => {
            const has = owned.has(a.id);
            const on = equipped.includes(a.id);
            const xpLocked = profile.xp < a.minXp;
            const affordable = a.price !== null && profile.kibbles >= a.price;
            return (
              <li
                key={a.id}
                className={`card flex flex-col gap-2 p-4 ${on ? "ring-4 ring-meadow-strong" : ""}`}
                onMouseEnter={() => !has && setPreview(a.id)}
                onMouseLeave={() => setPreview(null)}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-2xl" aria-hidden="true">
                    {a.emoji}
                  </span>
                  <div className="min-w-0">
                    <p className="font-black leading-tight">{a.label}</p>
                    <p className="text-xs text-ink-soft">{a.blurb}</p>
                  </div>
                </div>
                {has ? (
                  <button
                    type="button"
                    onClick={() => void equip(a.id)}
                    className={`btn mt-auto py-2 text-sm ${on ? "bg-meadow-strong text-ink" : "bg-white text-ink"}`}
                    aria-pressed={on}
                  >
                    {on ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" /> Porté · retirer
                      </>
                    ) : (
                      "Équiper"
                    )}
                  </button>
                ) : a.price === null ? (
                  <p className="mt-auto rounded-2xl bg-lavender-soft px-3 py-2 text-center text-sm font-bold text-lavender-ink">
                    🧣 À gagner en Promenade en duo
                  </p>
                ) : xpLocked ? (
                  <div className="mt-auto space-y-1">
                    <p className="flex items-center gap-1 text-sm font-bold text-ink-soft">
                      <Lock className="h-4 w-4" aria-hidden="true" /> {a.minXp} XP requis ({profile.xp} XP)
                    </p>
                    <Meter value={profile.xp / a.minXp} label={`XP : ${profile.xp} sur ${a.minXp}`} tone="lavender" height="h-2" />
                  </div>
                ) : (
                  <div className="mt-auto space-y-1.5">
                    {!affordable && (
                      <Meter
                        value={profile.kibbles / a.price}
                        label={`Croquettes : ${profile.kibbles} sur ${a.price}`}
                        tone="caramel"
                        height="h-2"
                      />
                    )}
                    <button
                      type="button"
                      disabled={!affordable || busy !== null}
                      onClick={() => void buy(a.id)}
                      className="btn w-full bg-caramel-strong py-2 text-sm text-ink"
                    >
                      {busy === a.id ? "Achat…" : <>Acheter · <Kibbles n={a.price} /></>}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-xs text-ink-soft">
          Survole un objet pour l&apos;essayer. Un seul accessoire par emplacement (tête, visage, cou, corps).
        </p>
      </section>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
