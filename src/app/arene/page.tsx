"use client";

import { Suspense } from "react";
import ArenaScreen from "@/components/ArenaScreen";
import { Gate } from "@/components/Shell";
import WorldPanel from "@/components/world/WorldPanel";

export default function ArenaPage() {
  return (
    <Suspense>
      <Gate>
        {() => (
          <WorldPanel place="ring" title="L'arène en direct" back={{ href: "/duels", label: "Ring" }}>
            <ArenaScreen />
          </WorldPanel>
        )}
      </Gate>
    </Suspense>
  );
}
