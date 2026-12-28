/* The table: the host's room. */
import { said } from "./said";

export interface Seat {
  name: string;
  text: string;
  link: { label: string; href: string };
  /** A second door from the same seat. */
  also?: { label: string; href: string };
  note?: string;
}

/** One sentence, with who decided it and when. Without `text` the page shows nothing in its place. */
export interface FamilyLine {
  text?: string;
  decidedBy: string;
  decidedOn: string;
  erkansOwnWord: boolean;
}

export const table = {
  lede: "Every house has a table. This one is where Erkan hosts.",
  intro: [
    "Erkan hosts live sessions, and the door is open. Here is where to pull up a chair.",
  ],

  seatsTitle: "Pull up a chair",
  seats: <Seat[]>[
    {
      name: "At the desk, live",
      text: "The New York session on Erkan's own channel.",
      link: { label: "Market Athlete, live streams", href: "https://www.youtube.com/@marketathlete/streams" },
    },
    {
      name: "The Sushi Box",
      text: "The Asia session with TraderMade, TMade Alex's community. Erkan hosts it.",
      link: { label: "The live streams, on TMade Alex's channel", href: "https://www.youtube.com/@TMadeAlex/streams" },
      also: { label: "A friend's site for TMade Alex", href: "https://tmadealex.github.io/" },
      note: "Erkan's bio on X reads \"Streamer @ TraderMade\". \"Sushi Box\" is a name heard on that session's streams.",
    },
    {
      name: "In the Lab",
      text: "Erkan coaches in the Liquidity Lab, which Erkan lists as \"Education and community\".",
      link: { label: "The Liquidity Lab", href: "https://iamzarb.com/" },
    },
  ],

  cookedTitle: "In Erkan's own word",
  cooked: said.cooked,
  cookedNote: "The word is Erkan's own, from the day itself.",

  /*
   * One sentence about Erkan's family, and only one.
   *
   * It is here by the decision of the friend who looks after this house, made on 11 December 2026. It is NOT
   * yet Erkan's own word: no page of Erkan's says it. So one word from Erkan takes it out.
   *
   * TO TAKE IT OUT: delete the one line below that begins with `text:` and save. That is the whole change. The
   * table's page then shows nothing in its place, and the kept place under it stays as it is.
   * IF ERKAN SAYS IT STAYS: change `erkansOwnWord` to true and write the day beside it.
   *
   * It names no restaurant, no person, no place and no menu, and it tells no story. Add nothing to it, and write
   * about the family nowhere else in this house.
   */
  family: <FamilyLine>{
    text: "Erkan helps at the family's restaurant.",
    decidedBy: "the friend who looks after this house",
    decidedOn: "2026-12-11",
    erkansOwnWord: false,
  },

  /* The kept place: for the link to that restaurant, and for whatever else Erkan wants on this table. */
  kept: "One more chair, and whatever Erkan wants to set on this table.",
};
