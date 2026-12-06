"use client";

import DuoScreen from "@/components/DuoScreen";
import { Gate } from "@/components/Shell";
import WorldPanel from "@/components/world/WorldPanel";

export default function DuoPage() {
  return (
    <Gate>
      {() => (
        <WorldPanel place="park" title="Promenade en duo" back={{ href: "/parc", label: "Parc" }}>
          <DuoScreen />
        </WorldPanel>
      )}
    </Gate>
  );
}
