import type { MetadataRoute } from "next";
import { rooms } from "@/data/rooms";
import { site } from "@/data/site";

export const dynamic = "force-static";

/* Every room with an address, for search engines. Erkan wants the house found. */
export default function sitemap(): MetadataRoute.Sitemap {
  return rooms
    .filter((r) => r.href)
    .map((r) => ({ url: `${site.url}${r.href}`, changeFrequency: "weekly", priority: r.href === "/" ? 1 : 0.7 }));
}
