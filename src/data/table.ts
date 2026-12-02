/* The table: the host's room. */
import { said } from "./said";

export const table = {
  lede: "Every house has a table. This one is where Erkan hosts.",
  intro: [
    "Erkan hosts live sessions, and the door is open. Here is where to pull up a chair.",
  ],

  seatsTitle: "Pull up a chair",
  seats: [
    {
      name: "At the desk, live",
      text: "The New York session on Erkan's own channel.",
      link: { label: "Market Athlete, live streams", href: "https://www.youtube.com/@marketathlete/streams" },
    },
    {
      name: "With TraderMade",
      text: "Erkan's bio on X reads \"Streamer @ TraderMade\". TraderMade is TMade Alex's community.",
      link: { label: "TMade Alex on YouTube", href: "https://www.youtube.com/@TMadeAlex" },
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
