/*
 * What search engines are given, beyond the rooms.
 *
 * Erkan is ready for the whole home to be found (Erkan's word, through the friend who looks after the house, 2 and
 * 14 December 2026). The switches stay where they are: `indexable` and `ready` in site.ts open the house, and the
 * record of changes (the AstroLog) and the reading room each have their own, which were open when read on 14
 * December 2026. A search engine reads only one robots file at this address, the house's, and one sitemap, the
 * house's: so the sitemap also names the house's pages that are not rooms, and the front doors of the two other
 * public places that live under the same address. Search engines find the rest of each by its own links.
 *
 * Never listed: the earlier versions of the house (/earlier/) and the preview (/preview/). They are copies, kept
 * as they were, and robots.ts asks search engines to leave them out.
 */
export const search = {
  /* Pages of the house that are not rooms. */
  pages: [
    { href: "/replay/", priority: 0.5 },
    { href: "/support/", priority: 0.3 },
  ],
  /* The other public places at this address, each published from its own repository. */
  elsewhere: [
    { href: "/changelog-astro-public/", priority: 0.5 },
    { href: "/changelog-astro-public/changelog", priority: 0.4 },
    { href: "/changelog-astro-public/library", priority: 0.3 },
    { href: "/changelog-astro-public/map", priority: 0.3 },
    { href: "/reading-room-public/", priority: 0.4 },
  ],
};
