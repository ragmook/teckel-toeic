"use client";

import { Suspense } from "react";
import PlayScreen from "@/components/PlayScreen";
import { Gate } from "@/components/Shell";

export default function PlayPage() {
  return (
    <Suspense>
      <Gate wide>{() => <PlayScreen />}</Gate>
    </Suspense>
  );
}
