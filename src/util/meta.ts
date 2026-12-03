import type { Metadata } from "next";
import { room, type RoomId } from "@/data/rooms";

/* What a search engine and a link preview are told about a room: its name, its one line, its own address. */
export function roomMeta(id: RoomId): Metadata {
  const r = room(id);
  return {
    title: r.name,
    description: r.line,
    alternates: { canonical: r.href },
    openGraph: { title: r.name, description: r.line, url: r.href },
  };
}
