"use client";

import { Suspense } from "react";
import DuelsScreen from "@/components/DuelsScreen";
import { Gate } from "@/components/Shell";
import WorldPanel from "@/components/world/WorldPanel";

export default function DuelsPage() {
  return (
    <Suspense>
      <Gate>
        {() => (
          <WorldPanel place="ring" title="Le ring" back={{ href: "/parc", label: "Parc" }}>
            <DuelsScreen />
          </WorldPanel>
        )}
      </Gate>
    </Suspense>
  );
}
