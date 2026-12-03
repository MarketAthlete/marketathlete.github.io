import type { Metadata } from "next";
import Pantry from "@/components/Pantry";
import { pantry } from "@/data/pantry";

export const metadata: Metadata = { title: pantry.title, robots: { index: false } };

/* A wrong address. Nobody is lost in this house: it opens onto the pantry. */
export default function NotFound() {
  return <Pantry />;
}
