/* The coach's corner. */
import { said } from "./said";

export const coaching = {
  lede: said.believeInYou,
  three: "Forward action. Fierce accountability. Relentless consistency.",
  intro: ["Erkan coaches traders. Both of Erkan's bios say where."],

  lab: {
    title: "The Liquidity Lab",
    text: "Erkan's bio names Erkan as a trading coach for the Liquidity Lab, and Erkan's own links list Zarb's page under \"Education and community\".",
    said: said.instagramBio,
    link: { label: "The Liquidity Lab, on its own page", href: "https://iamzarb.com/" },
    note: "What the Lab offers is on that page, in Zarb's words.",
  },

  beside: {
    title: "Who Erkan works beside",
    lead: "Each on a page of their own. Their work is theirs to tell.",
    people: [
      {
        name: "Zarb",
        what: "The Liquidity Lab",
        links: [
          { label: "iamzarb.com", href: "https://iamzarb.com/" },
          { label: "Zarb on X", href: "https://x.com/iamzarb" },
        ],
        said: said.withZarb,
      },
      {
        name: "TMade Alex",
        what: "TraderMade, where Erkan hosts the Asia session",
        links: [
          { label: "tmadealex.github.io", href: "https://tmadealex.github.io/" },
          { label: "TMade Alex on YouTube", href: "https://www.youtube.com/@TMadeAlex" },
          { label: "TMade Alex on X", href: "https://x.com/TMadeAlex" },
        ],
        said: said.xBio,
      },
    ],
  },

  mind: {
    title: "Erkan, on the mind",
    lines: [said.psychology, said.limitations, said.sinkOrSwim],
  },

  kept: "How Erkan coaches, and how to ask, in Erkan's own words.",
};
