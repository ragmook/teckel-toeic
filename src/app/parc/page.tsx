"use client";

import ParkScene from "@/components/world/ParkScene";
import { Gate } from "@/components/Shell";

export default function ParkPage() {
  return <Gate>{() => <ParkScene />}</Gate>;
}
