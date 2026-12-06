"use client";

import { Suspense } from "react";
import DuelPlayScreen from "@/components/DuelPlayScreen";
import { Gate } from "@/components/Shell";

export default function DuelPage() {
  return (
    <Suspense>
      <Gate wide>{() => <DuelPlayScreen />}</Gate>
    </Suspense>
  );
}
