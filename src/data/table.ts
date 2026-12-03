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
      also: { label: "TMade Alex's own site", href: "https://tmadealex.github.io/" },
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

  kept: "One more chair, and whatever Erkan wants to set on this table.",
};
