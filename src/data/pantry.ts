/* The pantry: the page for a wrong address, and for anyone who presses "Lost?". */
import { said } from "./said";

export const pantry = {
  title: "You are never lost in this house.",
  lede: "This is the pantry. The address asked for is not on a shelf here, but every room is one step away.",
  shelf: "On the shelf",
  takeTitle: "One for the road",
  take: said.masterYourself,
  back: { label: "Back to the front door", href: "/" },
};
