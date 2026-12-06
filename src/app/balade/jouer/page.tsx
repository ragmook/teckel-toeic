"use client";

import { Suspense } from "react";
import PlayScreen from "@/components/PlayScreen";
import { Gate } from "@/components/Shell";
import WorldPanel from "@/components/world/WorldPanel";

export default function PlayPage() {
  return (
    <Suspense>
      <Gate>
        {() => (
          <WorldPanel place="desk" title="En balade TOEIC" back={{ href: "/balade", label: "Bureau" }}>
            <PlayScreen />
          </WorldPanel>
        )}
      </Gate>
    </Suspense>
  );
}
