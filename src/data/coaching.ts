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
   * pages it was read, and the day. Or, where the friend who looks after this house gave the address, with
   * `given` saying so and the day. Any other address is not added. Nothing is copied from the page an address
   * leads to: no picture, no caption, no count.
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
          src: "/assets/beside/zarb-page-tall.jpg",
          width: 640,
          height: 515,
          alt: "Zarb's own page, its first screen: the name Zarbs Liquidity Lab, the headline \"Stop chasing systems. Build yours.\", the lines under it, and two buttons.",
          caption: "A still of Zarb's own page.",
          where: "iamzarb.com",
          href: "https://iamzarb.com/",
          readOn: "2026-12-12",
        },
        links: [
          { label: "Zarb's own page", href: "https://iamzarb.com/" },
          { label: "Zarb on X", href: "https://x.com/iamzarb" },
          /* Given by the friend who looks after this house on 12 December 2026. Not read from Zarb's own pages. */
          { label: "Zarb on Instagram", href: "https://www.instagram.com/iamzarb_/", given: { by: "the friend who looks after this house", on: "2026-12-12" } },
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
          text: "Trade futures with confidence. Live streams Monday-Friday.",
          where: "TMade Alex's YouTube channel",
          href: "https://www.youtube.com/@TMadeAlex",
          readOn: "2026-12-28",
        },
        still: {
          src: "/assets/beside/tmade-alex-page-tall.jpg",
          width: 640,
          height: 600,
          alt: "A site a friend in the community made for TMade Alex, its first screen: the name TMade Alex, the lines under it, two buttons, and a card with the days and hours of the live streams.",
          caption: "A still of a site a friend in the community made for TMade Alex.",
          where: "tmadealex.github.io",
          href: "https://tmadealex.github.io/",
          readOn: "2026-12-12",
        },
        links: [
          { label: "TMade Alex on YouTube", href: "https://www.youtube.com/@TMadeAlex" },
          { label: "TMade Alex on X", href: "https://x.com/TMadeAlex" },
          {
            label: "TMade Alex on Instagram",
            href: "https://www.instagram.com/tmadealex/",
            from: { where: "TMade Alex's YouTube channel", href: "https://www.youtube.com/@TMadeAlex", readOn: "2026-12-28" },
          },
          { label: "A friend's site for TMade Alex", href: "https://tmadealex.github.io/" },
        ],
        said: [said.xBio],
      },
    ],
    note: "A line in quotation marks under a name is from that person's own page, read on the day shown, and each picture says whose page it shows. None of their figures is repeated in this house.",

    /* The same two people, small, on the desk. */
    small: {
      lead: "Each on a page of their own. A name opens that person's place in the coach's corner.",
      more: {
        label: "More in the coach's corner",
        href: "/coaching/#beside",
        room: "/coaching/",
        line: "A still of a page, a line in each person's own words, and links to their pages.",
      },
    },
  },

  mind: {
    title: "Erkan, on the mind",
    lines: [said.psychology, said.limitations, said.sinkOrSwim],
  },

  kept: "How Erkan coaches, and how to ask, in Erkan's own words.",
};
