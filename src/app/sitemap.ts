import type { MetadataRoute } from "next";
import { rooms } from "@/data/rooms";
import { search } from "@/data/search";
import { site } from "@/data/site";

export const dynamic = "force-static";

/*
 * Every room with an address, the house's other pages, and the front doors of the other public places at this
 * address (src/data/search.ts), for search engines. Erkan wants the whole home found. Only while the house is open.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!(site.indexable && site.ready)) return [];
  const roomsListed = rooms
    .filter((r) => r.href)
    .map((r) => ({ url: `${site.url}${r.href}`, changeFrequency: "weekly" as const, priority: r.href === "/" ? 1 : 0.7 }));
  const more = [...search.pages, ...search.elsewhere].map((p) => ({ url: `${site.url}${p.href}`, changeFrequency: "weekly" as const, priority: p.priority }));
  return [...roomsListed, ...more];
}
