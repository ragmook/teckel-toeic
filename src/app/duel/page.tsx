"use client";

import { Suspense } from "react";
import DuelPlayScreen from "@/components/DuelPlayScreen";
import { Gate } from "@/components/Shell";
import WorldPanel from "@/components/world/WorldPanel";

export default function DuelPage() {
  return (
    <Suspense>
      <Gate>
        {() => (
          <WorldPanel place="ring" title="Duel asynchrone" back={{ href: "/duels", label: "Ring" }}>
            <DuelPlayScreen />
          </WorldPanel>
        )}
      </Gate>
    </Suspense>
  );
}
