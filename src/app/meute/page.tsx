"use client";

import PackScreen from "@/components/PackScreen";
import { Gate } from "@/components/Shell";

export default function PackPage() {
  return <Gate wide>{() => <PackScreen />}</Gate>;
}
