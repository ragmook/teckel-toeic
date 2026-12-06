"use client";

import { Suspense } from "react";
import ArenaScreen from "@/components/ArenaScreen";
import { Gate } from "@/components/Shell";

export default function ArenaPage() {
  return (
    <Suspense>
      <Gate wide>{() => <ArenaScreen />}</Gate>
    </Suspense>
  );
}
