import Pantry from "@/components/Pantry";
import { roomMeta } from "@/util/meta";

export const metadata = roomMeta("pantry");

/* The pantry has an address of its own, for the "Lost?" door on the plan. */
export default function PantryPage() {
  return <Pantry />;
}
