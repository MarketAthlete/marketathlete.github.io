"use client";

import { usePathname } from "next/navigation";
import { rooms } from "@/data/rooms";

/*
 * After the name in the bar: a pipe, and the room the visitor is in. The bar cannot hold every room, so this is
 * how it says where one is. An address that is not a room is the pantry, as everywhere in the house, except the few
 * pages below: real pages that are not rooms, so they are named here and nowhere else (not on the plan, not in the
 * Rooms menu, not on the map of rooms).
 */
const pages = [
  { href: "/replay", name: "Play it again" },
  { href: "/support", name: "Support" },
];

export default function Where({ label }: { label: string }) {
  const path = (usePathname() ?? "/").replace(/\/+$/, "") || "/";
  const here =
    rooms.find((r) => r.href && (r.href.replace(/\/+$/, "") || "/") === path) ??
    pages.find((p) => p.href === path) ??
    rooms.find((r) => r.id === "pantry");
  if (!here) return null;
  return (
    <span className="bar-where">
      <span className="bar-pipe" aria-hidden="true">
        |
      </span>
      <span className="sr-only">{label} </span>
      {here.name}
    </span>
  );
}
