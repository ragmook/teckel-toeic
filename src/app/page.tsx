"use client";

import HomeScreen from "@/components/HomeScreen";
import { Gate } from "@/components/Shell";

export default function Home() {
  return <Gate wide>{() => <HomeScreen />}</Gate>;
}
