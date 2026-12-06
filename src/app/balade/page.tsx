"use client";

import { Gate } from "@/components/Shell";
import TrainScreen from "@/components/TrainScreen";

export default function TrainPage() {
  return <Gate wide>{() => <TrainScreen />}</Gate>;
}
