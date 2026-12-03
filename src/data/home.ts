/* The front door: the first screen, and what sits under the plan. */
import { said } from "./said";

export const home = {
  /* Over the name. */
  kicker: "The house of Erkan",
  /* The channel's own first sentence. */
  lede: said.bridges,
  intro: [
    "Erkan trades futures live, coaches other traders, and trains. This house has a room for each.",
    "Every quoted line in it is Erkan's own, with where it was said. A room that is still waiting says so.",
  ],
  comeIn: { label: "Come in", href: "/table/" },
  seeRooms: { label: "See every room", href: "#rooms" },

  linesTitle: "In Erkan's own words",
  lines: [said.masterYourself, said.stayPatient, said.knowThyself],

  latestTitle: "Latest from the desk",
  latestNote: "The three newest uploads on the channel.",
  latestMore: { label: "The whole film room", href: "/film/" },

  roomsTitle: "Every room",
};
