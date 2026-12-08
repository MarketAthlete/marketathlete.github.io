import type { MetadataRoute } from "next";
import { site } from "@/data/site";

export const dynamic = "force-static";

/*
 * Search engines are welcome while `indexable` and `ready` in src/data/site.ts are both true. Two folders are
 * never for listing: the earlier versions of the house (/earlier/) and the preview of the next one (/preview/).
 * The sitemap names rooms only, so it leaves both out too.
 */
export default function robots(): MetadataRoute.Robots {
  const open = site.indexable && site.ready;
  return {
    rules: open ? { userAgent: "*", allow: "/", disallow: ["/earlier/", "/preview/"] } : { userAgent: "*", disallow: "/" },
    sitemap: open ? `${site.url}/sitemap.xml` : undefined,
  };
}
