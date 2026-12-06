"use client";

import { motion } from "framer-motion";
import { Check, Lock } from "lucide-react";
import { useState } from "react";
import { useReadyApp } from "./AppProvider";
import DachshundEngine from "./DachshundEngine";
import { Meter, Toast } from "./ui";
import DialogueBox from "./world/DialogueBox";
import { KennelArt, WindowArt } from "./world/props";
import {
  ACCESSORIES,
  ACCESSORY_BY_ID,
  COAT_ORDER,
  COATS,
  FUR_LABEL,
  PERSONALITIES,
  THEMES,
  friendlyError,
  toggleEquip,
  wearables,
  type Accessory,
  type AccessoryId,
  type Coat,
  type DogRow,
  type FurLength,
  type Personality,
  type RoomTheme,
} from "@/lib/game";
import { sfx } from "@/lib/sound";
import { getSupabase } from "@/lib/supabase";

type Drawer = "wear" | "dog" | "room";

const SLOT_LABEL: Record<string, string> = { head: "Tête", face: "Visage", neck: "Cou", body: "Corps" };

/** L'armoire & l'atelier : accessoires, morphologie, caractère et décor. */
export default function DressingScreen() {
  const { profile, dog, userId, patchDog, patchProfile } = useReadyApp();
  const [drawer, setDrawer] = useState<Drawer>("wear");
  const [selected, setSelected] = useState<AccessoryId>("hachimaki");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [message, setMessage] = useState(
    `Bienvenue dans l'armoire ! Chaque croquette gagnée en révisant peut devenir un accessoire pour ${dog.name}.`,
  );
  const [name, setName] = useState(dog.name);

  const owned = new Set(dog.unlocked_accessories);
  const equipped = dog.equipped_accessories;
  const sel = ACCESSORY_BY_ID[selected];
  const tryOn = drawer === "wear" && !equipped.includes(selected) && ["head", "face", "neck", "body"].includes(sel.slot);
  const previewSet = tryOn ? toggleEquip(equipped, selected) : equipped;

  const save = async (patch: Partial<DogRow>, prev: Partial<DogRow>) => {
    patchDog(patch);
    const { error } = await getSupabase().from("dachshunds").update(patch).eq("user_id", userId);
    if (error) {
      patchDog(prev);
      sfx.error();
      setToast(friendlyError(error));
      return false;
    }
    return true;
  };

  const buy = async (a: Accessory) => {
    setBusy(true);
    const { data, error } = await getSupabase().rpc("buy_accessory", { p_item: a.id });
    setBusy(false);
    if (error) {
      sfx.error();
      return setMessage(friendlyError(error));
    }
    sfx.success();
    const unlocked = [...dog.unlocked_accessories, a.id];
    patchProfile({ kibbles: (data as { kibbles: number }).kibbles });
    patchDog({ unlocked_accessories: unlocked });
    setMessage(`Waouh, ${a.label.toLowerCase()} ! ${dog.name} se dandine de joie 😍`);
    if (a.slot === "theme") await setTheme(a.id.replace("theme_", "") as RoomTheme, unlocked);
    else await equip(a.id, unlocked);
  };

  const equip = async (id: AccessoryId, unlocked = dog.unlocked_accessories) => {
    const next = toggleEquip(equipped, id);
    sfx.pop();
    await save({ equipped_accessories: next, unlocked_accessories: unlocked }, { equipped_accessories: equipped });
  };

  const setTheme = async (t: RoomTheme, unlocked = dog.unlocked_accessories) => {
    sfx.pop();
    if (await save({ room_theme: t, unlocked_accessories: unlocked }, { room_theme: dog.room_theme })) {
      setMessage(`Nouveau décor : ${THEMES[t].label} ! ${dog.name} renifle chaque recoin 🏡`);
    }
  };

  const setLook = async (patch: Partial<Pick<DogRow, "coat_type" | "fur_length" | "personality">>) => {
    sfx.pop();
    const prev = { coat_type: dog.coat_type, fur_length: dog.fur_length, personality: dog.personality };
    await save(patch, prev);
  };

  const rename = async () => {
    const n = name.trim();
    if (!n || n === dog.name) return;
    if (await save({ name: n }, { name: dog.name })) setMessage(`${n} ? Quel joli prénom ! Il répond déjà en remuant la queue.`);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.25fr]">
      {/* Le miroir */}
      <section className="lg:sticky lg:top-20 lg:self-start">
        <div className="relative overflow-hidden rounded-[2.2rem] border-[10px] border-[#d9a676] bg-gradient-to-b from-[#f5fbff] to-[#e3f1fb] p-4 shadow-soft">
          <div className="absolute -right-10 top-6 h-40 w-16 rotate-12 bg-white/50" aria-hidden="true" />
          <DachshundEngine
            coat={dog.coat_type}
            fur={dog.fur_length}
            accessories={wearables(previewSet)}
            pose={tryOn ? "hop" : "stand"}
            expression="happy"
            happiness={95}
            lookAtPointer
            className="relative mx-auto w-full max-w-md"
            title={`${dog.name} devant le miroir`}
          />
          {tryOn && (
            <p className="relative text-center text-sm font-black text-lavender-ink">Essayage : {sel.label}</p>
          )}
        </div>
        <div className="mt-3">
          <DialogueBox speaker={dog.name} text={message} />
        </div>
      </section>

      <section className="space-y-4">
        {/* Les tiroirs */}
        <div role="tablist" className="grid grid-cols-3 gap-2">
          {(
            [
              ["wear", "👒 Accessoires"],
              ["dog", "🐕 Robe & caractère"],
              ["room", "🏡 Décor"],
            ] as const
          ).map(([d, label]) => (
            <button
              key={d}
              type="button"
              role="tab"
              aria-selected={drawer === d}
              onClick={() => {
                setDrawer(d);
                sfx.open();
              }}
              className={`rounded-xl border-b-4 px-2 py-2.5 text-sm font-black transition ${
                drawer === d ? "border-[#8a5a3c] bg-[#c98f5e] text-cream" : "border-[#c98f5e] bg-[#e6b98a] text-ink hover:bg-[#dcaa78]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {drawer === "wear" && (
          <>
            {/* Le portant : étiquettes suspendues */}
            <div className="relative rounded-3xl bg-[#5b4636]/90 px-3 pb-4 pt-6">
              <div className="absolute inset-x-4 top-3 h-2 rounded-full bg-[#c9a27a]" aria-hidden="true" />
              <ul className="flex flex-wrap justify-center gap-x-2 gap-y-3">
                {ACCESSORIES.filter((a) => a.slot !== "theme" && a.slot !== "room").map((a, i) => {
                  const on = equipped.includes(a.id);
                  return (
                    <li key={a.id}>
                      <motion.button
                        type="button"
                        onClick={() => {
                          setSelected(a.id);
                          sfx.pop();
                        }}
                        onMouseEnter={() => setSelected(a.id)}
                        animate={selected === a.id ? { rotate: [0, -4, 3, 0] } : { rotate: i % 2 ? 2 : -2 }}
                        className={`tag relative flex w-24 flex-col items-center px-2 pb-2 pt-4 text-center ${selected === a.id ? "tag-on" : ""}`}
                        aria-pressed={selected === a.id}
                        aria-label={`${a.label}${on ? " (porté)" : owned.has(a.id) ? " (débloqué)" : ""}`}
                      >
                        <span className="text-2xl" aria-hidden="true">
                          {a.emoji}
                        </span>
                        <span className="text-[11px] font-black leading-tight">{a.label}</span>
                        <span className="mt-0.5 text-[11px] font-bold text-ink-soft">
                          {on ? "✅ porté" : owned.has(a.id) ? "à toi" : a.price === null ? "duo" : `${a.price} 🍪`}
                        </span>
                      </motion.button>
                    </li>
                  );
                })}
              </ul>
            </div>
            <ItemPanel
              a={sel}
              owned={owned.has(sel.id)}
              on={equipped.includes(sel.id)}
              kibbles={profile.kibbles}
              xp={profile.xp}
              busy={busy}
              onBuy={() => void buy(sel)}
              onEquip={() => void equip(sel.id)}
            />
            <p className="text-xs font-bold text-ink-soft">Survole ou touche une étiquette pour l&apos;essayer devant le miroir. Un accessoire par emplacement (tête, visage, cou, corps).</p>
          </>
        )}

        {drawer === "dog" && (
          <div className="paper space-y-5 p-5">
            <label className="block">
              <span className="mb-1 block text-sm font-extrabold">Son prénom</span>
              <span className="flex gap-2">
                <input value={name} onChange={(e) => setName(e.target.value.slice(0, 20))} className="field" maxLength={20} />
                <button type="button" onClick={() => void rename()} disabled={!name.trim() || name.trim() === dog.name} className="btn bg-caramel-strong px-4 text-ink">
                  OK
                </button>
              </span>
            </label>
            <fieldset>
              <legend className="mb-2 text-sm font-extrabold">Robe</legend>
              <div className="grid grid-cols-3 gap-2">
                {COAT_ORDER.map((c: Coat) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => void setLook({ coat_type: c })}
                    aria-pressed={dog.coat_type === c}
                    className={`flex items-center gap-2 rounded-2xl border-2 px-2 py-2 text-left text-sm font-extrabold ${
                      dog.coat_type === c ? "border-caramel-strong bg-caramel-soft" : "border-ink/10 bg-white/70"
                    }`}
                  >
                    <span className="h-6 w-6 shrink-0 rounded-full border-2 border-white" style={{ background: COATS[c].body }} aria-hidden="true" />
                    {COATS[c].label}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-sm font-extrabold">Poil</legend>
              <div className="grid grid-cols-2 gap-2">
                {(["short", "long"] as FurLength[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => void setLook({ fur_length: f })}
                    aria-pressed={dog.fur_length === f}
                    className={`rounded-2xl border-2 px-3 py-2 font-extrabold ${dog.fur_length === f ? "border-caramel-strong bg-caramel-soft" : "border-ink/10 bg-white/70"}`}
                  >
                    {FUR_LABEL[f]}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-sm font-extrabold">Caractère</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {(Object.keys(PERSONALITIES) as Personality[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => void setLook({ personality: p })}
                    aria-pressed={dog.personality === p}
                    className={`rounded-2xl border-2 p-2.5 text-left ${dog.personality === p ? "border-caramel-strong bg-caramel-soft" : "border-ink/10 bg-white/70"}`}
                  >
                    <span className="block font-black">
                      {PERSONALITIES[p].emoji} {PERSONALITIES[p].label}
                    </span>
                    <span className="block text-xs text-ink-soft">{PERSONALITIES[p].blurb}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        )}

        {drawer === "room" && (
          <div className="space-y-3">
            <ul className="grid gap-3 sm:grid-cols-2">
              {(Object.keys(THEMES) as RoomTheme[]).map((t) => {
                const th = THEMES[t];
                const item = th.item ? ACCESSORY_BY_ID[th.item] : null;
                const has = !item || owned.has(item.id);
                const active = (dog.room_theme ?? "cosy") === t;
                return (
                  <li key={t} className={`paper overflow-hidden ${active ? "ring-4 ring-meadow-strong" : ""}`}>
                    <div className="relative h-28" style={{ background: `linear-gradient(${th.wall[0]}, ${th.wall[1]} 62%, ${th.floor[0]} 62%, ${th.floor[1]})` }}>
                      <div className="absolute left-1/2 top-2 h-20 w-28 -translate-x-1/2">
                        <WindowArt theme={t} night={false} />
                      </div>
                    </div>
                    <div className="space-y-2 p-3">
                      <p className="font-black">{th.label}</p>
                      {has ? (
                        <button
                          type="button"
                          disabled={active}
                          onClick={() => void setTheme(t)}
                          className={`btn w-full py-2 text-sm text-ink ${active ? "bg-meadow-strong" : "bg-white"}`}
                        >
                          {active ? (
                            <>
                              <Check className="h-4 w-4" aria-hidden="true" /> Décor actuel
                            </>
                          ) : (
                            "Installer"
                          )}
                        </button>
                      ) : (
                        <BuyButton a={item!} kibbles={profile.kibbles} xp={profile.xp} busy={busy} onBuy={() => void buy(item!)} />
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="paper flex items-center gap-4 p-4">
              <span className="h-20 w-24 shrink-0">
                <KennelArt />
              </span>
              <div className="min-w-0 flex-1 space-y-2">
                <p className="font-black">{ACCESSORY_BY_ID.kennel.label}</p>
                <p className="text-xs text-ink-soft">{ACCESSORY_BY_ID.kennel.blurb}</p>
                {owned.has("kennel") ? (
                  <button type="button" onClick={() => void equip("kennel")} className={`btn w-full py-2 text-sm text-ink ${equipped.includes("kennel") ? "bg-meadow-strong" : "bg-white"}`}>
                    {equipped.includes("kennel") ? "Installée · ranger" : "Installer dans la pièce"}
                  </button>
                ) : (
                  <BuyButton a={ACCESSORY_BY_ID.kennel} kibbles={profile.kibbles} xp={profile.xp} busy={busy} onBuy={() => void buy(ACCESSORY_BY_ID.kennel)} />
                )}
              </div>
            </div>
          </div>
        )}
      </section>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}

function ItemPanel({
  a,
  owned,
  on,
  kibbles,
  xp,
  busy,
  onBuy,
  onEquip,
}: {
  a: Accessory;
  owned: boolean;
  on: boolean;
  kibbles: number;
  xp: number;
  busy: boolean;
  onBuy: () => void;
  onEquip: () => void;
}) {
  return (
    <div className="paper flex flex-wrap items-center gap-4 p-4">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cream text-3xl" aria-hidden="true">
        {a.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-black">
          {a.label} <span className="text-xs font-bold text-ink-soft">· {SLOT_LABEL[a.slot]}</span>
        </p>
        <p className="text-sm text-ink-soft">{a.blurb}</p>
      </div>
      <div className="w-full sm:w-48">
        {owned ? (
          <button type="button" onClick={onEquip} className={`btn w-full py-2 text-sm text-ink ${on ? "bg-meadow-strong" : "bg-white"}`} aria-pressed={on}>
            {on ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" /> Porté · retirer
              </>
            ) : (
              "Équiper"
            )}
          </button>
        ) : a.price === null ? (
          <p className="rounded-2xl bg-lavender-soft px-3 py-2 text-center text-sm font-bold text-lavender-ink">💞 À gagner en Promenade en duo</p>
        ) : (
          <BuyButton a={a} kibbles={kibbles} xp={xp} busy={busy} onBuy={onBuy} />
        )}
      </div>
    </div>
  );
}

function BuyButton({ a, kibbles, xp, busy, onBuy }: { a: Accessory; kibbles: number; xp: number; busy: boolean; onBuy: () => void }) {
  if (xp < a.minXp) {
    return (
      <div className="space-y-1">
        <p className="flex items-center gap-1 text-sm font-bold text-ink-soft">
          <Lock className="h-4 w-4" aria-hidden="true" /> {a.minXp} XP requis ({xp} XP)
        </p>
        <Meter value={xp / a.minXp} label={`XP : ${xp} sur ${a.minXp}`} tone="lavender" height="h-2" />
      </div>
    );
  }
  const price = a.price ?? 0;
  return (
    <div className="space-y-1.5">
      {kibbles < price && <Meter value={kibbles / price} label={`Croquettes : ${kibbles} sur ${price}`} tone="caramel" height="h-2" />}
      <button type="button" disabled={kibbles < price || busy} onClick={onBuy} className="btn w-full bg-caramel-strong py-2 text-sm text-ink">
        {busy ? "Achat…" : `Acheter · ${price} 🍪`}
      </button>
    </div>
  );
}
