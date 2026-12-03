import type { MetadataRoute } from "next";
import { site } from "@/data/site";

export const dynamic = "force-static";

/* Search engines are welcome while `indexable` and `ready` in src/data/site.ts are both true. */
export default function robots(): MetadataRoute.Robots {
  const open = site.indexable && site.ready;
  return {
    rules: open ? { userAgent: "*", allow: "/" } : { userAgent: "*", disallow: "/" },
    sitemap: open ? `${site.url}/sitemap.xml` : undefined,
  };
}
