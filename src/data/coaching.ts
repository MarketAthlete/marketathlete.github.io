/* The coach's corner. */
import { said } from "./said";
import type { Friend } from "./shoutouts";

export const coaching = {
  lede: said.believeInYou,
  three: "Forward action. Fierce accountability. Relentless consistency.",
  intro: ["Erkan coaches traders. Both of Erkan's bios say where, and the two people below are who Erkan works beside."],

  /*
   * Who Erkan works beside: one place for each person, and each by that person's own pages.
   *
   * A person is here by a few things, and nothing else: one line from a page that person runs, word for word,
   * with the page and the day it was read; a small still of that page, as a preview, linked to it (this site's
   * own copy, listed in PROVENANCE.md); one or two plain lines saying how Erkan's own pages join the two of them;
   * the lines of Erkan's that say so; and links to pages that person runs. None of their figures is repeated.
   *
   * TO ADD AN ADDRESS (an Instagram, say): add it to `links`, with `from` saying on which of that person's own
   * pages it was read, and the day. An address that is not on a page of their own is not added.
   */
  beside: {
    title: "Who Erkan works beside",
    lead: "Each on a page of their own. Their work is theirs to tell.",
    people: <Friend[]>[
      {
        id: "zarb",
        name: "Zarb",
        what: "The Liquidity Lab",
        beside: [
          "Erkan's bio names Erkan as a trading coach for the Liquidity Lab, and Erkan's own links list Zarb's page under \"Education and community\".",
        ],
        own: {
          text: "A group mentorship for serious prop firm traders",
          where: "Zarb's own page",
          href: "https://iamzarb.com/",
          readOn: "2026-12-12",
        },
        still: {
          src: "/assets/beside/zarb-page.jpg",
          width: 640,
          height: 310,
          alt: "The top of Zarb's own page: the name Zarbs Liquidity Lab, and the headline \"Stop chasing systems. Build yours.\"",
          caption: "A still of Zarb's own page.",
          where: "iamzarb.com",
          href: "https://iamzarb.com/",
          readOn: "2026-12-12",
        },
        links: [
          { label: "Zarb's own page", href: "https://iamzarb.com/" },
          { label: "Zarb on X", href: "https://x.com/iamzarb" },
        ],
        said: [said.instagramBio, said.withZarb],
        note: "What the Lab offers is on that page, in Zarb's words.",
      },
      {
        id: "tmade-alex",
        name: "TMade Alex",
        what: "TraderMade",
        beside: ["Erkan hosts the Asia session with TraderMade, TMade Alex's community."],
        own: {
          text: "Futures trader, streamer and host of TMade.",
          where: "TMade Alex's own site",
          href: "https://tmadealex.github.io/",
          readOn: "2026-12-12",
        },
        still: {
          src: "/assets/beside/tmade-alex-page.jpg",
          width: 640,
          height: 310,
          alt: "The top of TMade Alex's own site: the name TMade Alex, and the days and hours of the live streams.",
          caption: "A still of TMade Alex's own site.",
          where: "tmadealex.github.io",
          href: "https://tmadealex.github.io/",
          readOn: "2026-12-12",
        },
        links: [
          { label: "TMade Alex's own site", href: "https://tmadealex.github.io/" },
          { label: "TMade Alex on YouTube", href: "https://www.youtube.com/@TMadeAlex" },
          { label: "TMade Alex on X", href: "https://x.com/TMadeAlex" },
          {
            label: "TMade Alex on Instagram",
            href: "https://www.instagram.com/tmadealex/",
            from: { where: "TMade Alex's own site", href: "https://tmadealex.github.io/", readOn: "2026-12-12" },
          },
        ],
        said: [said.xBio],
      },
    ],
    note: "A line in quotation marks under a name, and the picture beside it, are from that person's own page, read on the day shown. None of their figures is repeated in this house.",

    /* The same two people, small, on the desk. */
    small: {
      lead: "Each on a page of their own.",
      more: { label: "More in the coach's corner", href: "/coaching/#beside" },
    },
  },

  mind: {
    title: "Erkan, on the mind",
    lines: [said.psychology, said.limitations, said.sinkOrSwim],
  },

  kept: "How Erkan coaches, and how to ask, in Erkan's own words.",
};
