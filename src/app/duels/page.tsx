"use client";

import { Suspense } from "react";
import DuelsScreen from "@/components/DuelsScreen";
import { Gate } from "@/components/Shell";

export default function DuelsPage() {
  return (
    <Suspense>
      <Gate wide>{() => <DuelsScreen />}</Gate>
    </Suspense>
  );
}
