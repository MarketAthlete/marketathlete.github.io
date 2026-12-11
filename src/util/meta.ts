import type { Metadata } from "next";
import { room, type RoomId } from "@/data/rooms";
import { site } from "@/data/site";
import { at } from "@/util/base";

/*
 * What a search engine and a link preview are told about a room: its name, its one line, its own address, and
 * the house's share card (the plan, drawn in chalk). A page's preview replaces the layout's whole, so the card
 * is named again here: without it a room's link was shared with no picture.
 */
export function roomMeta(id: RoomId): Metadata {
  const r = room(id);
  return {
    title: r.name,
    description: r.line,
    alternates: { canonical: r.href },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: r.name,
      description: r.line,
      url: r.href,
      images: [{ url: at(site.share.src), width: site.share.width, height: site.share.height, alt: site.share.alt }],
    },
  };
}
