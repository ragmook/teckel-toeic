"use client";

import { Suspense } from "react";
import InviteScreen from "@/components/InviteScreen";
import { Gate } from "@/components/Shell";

export default function InvitePage() {
  return (
    <Suspense>
      <Gate>{() => <InviteScreen />}</Gate>
    </Suspense>
  );
}
