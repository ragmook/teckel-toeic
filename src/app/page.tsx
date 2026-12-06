"use client";

import HomeScene from "@/components/world/HomeScene";
import { Gate } from "@/components/Shell";

export default function Home() {
  return <Gate>{() => <HomeScene />}</Gate>;
}
