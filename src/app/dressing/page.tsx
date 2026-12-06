"use client";

import DressingScreen from "@/components/DressingScreen";
import { Gate } from "@/components/Shell";

export default function DressingPage() {
  return <Gate wide>{() => <DressingScreen />}</Gate>;
}
