import type { MetadataRoute } from "next";
import { site } from "@/data/site";

export const dynamic = "force-static";

/*
 * Search engines are welcome while `indexable` and `ready` in src/data/site.ts are both true. Two folders are
 * never for listing: the earlier versions of the house (/earlier/) and the preview of the next one (/preview/).
 * This is the one robots file a search engine reads at this address, so it speaks for the record of changes and the
 * reading room too, which live under it. The sitemap (sitemap.ts, src/data/search.ts) names the rooms, the house's
 * other pages and those places' front doors, and leaves /earlier/ and /preview/ out.
 */
export default function robots(): MetadataRoute.Robots {
  const open = site.indexable && site.ready;
  return {
    rules: open ? { userAgent: "*", allow: "/", disallow: ["/earlier/", "/preview/"] } : { userAgent: "*", disallow: "/" },
    sitemap: open ? `${site.url}/sitemap.xml` : undefined,
  };
}
