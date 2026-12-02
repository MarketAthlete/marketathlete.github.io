/* The table: the host's room. */
import { said } from "./said";

export const table = {
  lede: "Every house has a table. This one is where Erkan hosts.",
  intro: [
    "Erkan hosts live sessions, and the door is open. Here is where to pull up a chair today.",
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
      text: "Erkan streams with TraderMade, on TMade Alex's channel.",
      link: { label: "TMade Alex, live streams", href: "https://www.youtube.com/@TMadeAlex/streams" },
    },
    {
      name: "In the Lab",
      text: "Erkan coaches in the Liquidity Lab, which Erkan lists as \"Education and community\".",
      link: { label: "The Liquidity Lab", href: "https://iamzarb.com/" },
    },
  ],

  cookedTitle: "In the kitchen's own word",
  cooked: said.cooked,
  cookedNote: "A good day, in Erkan's word, is one that got cooked.",

  kept: "One more chair, and whatever Erkan wants to set on this table.",
};
