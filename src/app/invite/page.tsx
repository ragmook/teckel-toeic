"use client";

import { Suspense } from "react";
import InviteScreen from "@/components/InviteScreen";
import { Gate } from "@/components/Shell";
import WorldPanel from "@/components/world/WorldPanel";

export default function InvitePage() {
  return (
    <Suspense>
      <Gate>
        {() => (
          <WorldPanel place="park" title="Invitation" back={{ href: "/parc", label: "Parc" }}>
            <InviteScreen />
          </WorldPanel>
        )}
      </Gate>
    </Suspense>
  );
}
