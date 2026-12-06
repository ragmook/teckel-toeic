"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useReadyApp } from "./AppProvider";
import Dachshund from "./Dachshund";
import { friendlyError } from "@/lib/game";
import { getSupabase } from "@/lib/supabase";

/** Lien d'invitation direct : /invite?u=pseudo */
export default function InviteScreen() {
  const params = useSearchParams();
  const { dog, profile } = useReadyApp();
  const username = (params.get("u") ?? "").toLowerCase();
  const [message, setMessage] = useState("Envoi de la demande d'ami…");
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    if (!username) {
      queueMicrotask(() => setMessage("Ce lien d'invitation est incomplet."));
      return;
    }
    if (username === profile.username) {
      queueMicrotask(() => setMessage("C'est ton propre lien d'invitation : partage-le à tes amis !"));
      return;
    }
    getSupabase()
      .rpc("send_friend_request", { p_username: username })
      .then(({ data, error }) => {
        if (error) return setMessage(friendlyError(error));
        setMessage(
          data === "accepted" || data === "already_friends"
            ? `Vous êtes amis avec @${username} ! Vos teckels peuvent se promener ensemble au parc 🌳`
            : `Demande envoyée à @${username}. Dès qu'il l'accepte, vos teckels se retrouvent au parc 🐾`,
        );
      });
  }, [profile.username, username]);

  return (
    <div className="card mx-auto max-w-lg space-y-4 p-6 text-center">
      <div className="mx-auto w-56">
        <Dachshund coat={dog.coat_type} mood="excited" accessories={dog.equipped_accessories.filter((a) => a !== "kennel")} className="w-full" />
      </div>
      <h1 className="text-2xl font-black">Invitation de @{username || "?"}</h1>
      <p className="font-bold text-ink-soft">{message}</p>
      <Link href="/meute" className="btn bg-caramel-strong text-ink">
        Aller à la Meute
      </Link>
    </div>
  );
}
