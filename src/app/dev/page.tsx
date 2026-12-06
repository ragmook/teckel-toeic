import { notFound } from "next/navigation";
import DevPlayground from "./DevPlayground";

/** Banc d'essai visuel, disponible uniquement en développement. */
export default function DevPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <DevPlayground />;
}
