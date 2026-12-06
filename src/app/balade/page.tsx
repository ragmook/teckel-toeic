"use client";

import TrainScreen from "@/components/TrainScreen";
import { Gate } from "@/components/Shell";
import WorldPanel from "@/components/world/WorldPanel";

export default function TrainPage() {
  return (
    <Gate>
      {() => (
        <WorldPanel place="desk" title="Le bureau d'étude">
          <TrainScreen />
        </WorldPanel>
      )}
    </Gate>
  );
}
