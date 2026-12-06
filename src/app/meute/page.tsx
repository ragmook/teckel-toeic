"use client";

import PackScreen from "@/components/PackScreen";
import { Gate } from "@/components/Shell";
import WorldPanel from "@/components/world/WorldPanel";

export default function PackPage() {
  return (
    <Gate>
      {() => (
        <WorldPanel place="park" title="La Meute" back={{ href: "/parc", label: "Parc" }}>
          <PackScreen />
        </WorldPanel>
      )}
    </Gate>
  );
}
