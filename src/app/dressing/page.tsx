"use client";

import DressingScreen from "@/components/DressingScreen";
import { Gate } from "@/components/Shell";
import WorldPanel from "@/components/world/WorldPanel";

export default function DressingPage() {
  return (
    <Gate>
      {() => (
        <WorldPanel place="wardrobe" title="L'armoire & l'atelier">
          <DressingScreen />
        </WorldPanel>
      )}
    </Gate>
  );
}
