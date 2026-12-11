/*
 * Shout-outs: the people Erkan works beside. ("Shout-outs" is a plain word for the room. It is not a quotation.)
 *
 * Each person is here by three things, and nothing else:
 *   own     one line from a page that person runs, word for word, with the page and the day it was read there
 *   beside  one plain line saying how Erkan's own pages join the two of them
 *   said    the line of Erkan's that says so (from said.ts)
 * and by links to pages that person runs. None of their figures is repeated, and their work is theirs to tell.
 *
 * TO ADD SOMEONE: copy one entry in `people`, change the words, and save. The room, the small list on the desk
 * and the card that opens on the way out all read this list, so nothing else needs touching. Only add someone
 * Erkan's own pages name.
 */
import { said, type Said } from "./said";

export interface OwnLine {
  /** The words, exactly as they stand on that person's own page. A line may be cut at its own words. */
  text: string;
  /** The page, in a word or two. */
  where: string;
  /** The address of that page. */
  href: string;
  /** The day the line was read on that page, as YYYY-MM-DD. */
  readOn: string;
}

export interface Friend {
  id: string;
  /** The name that person publishes under. */
  name: string;
  /** What that person runs, in a word or two. */
  what: string;
  own: OwnLine;
  beside: string;
  said: Said;
  /** Pages that person runs. The first is the one the desk's small list points to. */
  links: { label: string; href: string }[];
}

export const shoutouts = {
  lede: "The people Erkan works beside, each on a page of their own. Their work is theirs to tell.",
  /* Erkan's own post that names both of them. */
  said: said.namesBoth,

  peopleTitle: "Who is in this room",
  people: <Friend[]>[
    {
      id: "tmade-alex",
      name: "TMade Alex",
      what: "TraderMade",
      own: {
        text: "Futures trader, streamer and host of TMade.",
        where: "TMade Alex's own site",
        href: "https://tmadealex.github.io/",
        readOn: "2026-12-11",
      },
      beside: "Erkan hosts the Asia session with TraderMade, TMade Alex's community.",
      said: said.xBio,
      links: [
        { label: "TMade Alex's own site", href: "https://tmadealex.github.io/" },
        { label: "TMade Alex on YouTube", href: "https://www.youtube.com/@TMadeAlex" },
        { label: "TMade Alex on X", href: "https://x.com/TMadeAlex" },
      ],
    },
    {
      id: "zarb",
      name: "Zarb",
      what: "The Liquidity Lab",
      own: {
        text: "A group mentorship for serious prop firm traders",
        where: "Zarb's own page",
        href: "https://iamzarb.com/",
        readOn: "2026-12-11",
      },
      beside: "Erkan's bio names Erkan as a trading coach for the Liquidity Lab.",
      said: said.instagramBio,
      links: [
        { label: "Zarb's own page", href: "https://iamzarb.com/" },
        { label: "Zarb on X", href: "https://x.com/iamzarb" },
      ],
    },
  ],
  note: "A line in quotation marks under a name is from that person's own page, read on the day shown. None of their figures is repeated in this house.",

  /* The same people, small, on the desk. */
  small: {
    title: "Shout-outs",
    lead: "The people Erkan works beside.",
    more: { label: "The whole room", href: "/shout-outs/" },
  },

  kept: "A frame on this wall for whoever Erkan names next.",
};
