/*
 * The rooms of the house: the name of each, its address, and one line about it.
 * The plan on the first screen, the small plan on every page and the list of
 * rooms are all drawn from this one table, so they cannot disagree.
 *
 * kept: true means the room is waiting for Erkan. It is drawn with its door
 * open and says so. Take `kept` off when Erkan has filled the room.
 */

export type RoomId =
  | "door"
  | "training"
  | "desk"
  | "film"
  | "coaching"
  | "table"
  | "pantry"
  | "shoutouts"
  | "story"
  | "spare"
  | "letterbox";

export interface Room {
  id: RoomId;
  /** The name on the plan and at the top of the room. */
  name: string;
  /** The address of the room. A room with no page of its own has none. */
  href?: string;
  /** One plain line: what is in the room. */
  line: string;
  kept?: boolean;
}

export const rooms: Room[] = [
  { id: "door", name: "The front door", href: "/", line: "The plan of the house, and what Market Athlete is." },
  {
    id: "table",
    name: "The table",
    href: "/table/",
    line: "Where Erkan hosts, and where to pull up a chair.",
  },
  {
    id: "desk",
    name: "The desk",
    href: "/desk/",
    line: "Live sessions, the clock of the trading day, and the words Erkan trades by.",
  },
  {
    id: "training",
    name: "The training floor",
    href: "/training/",
    line: "Markets and fitness, in Erkan's own words, and a drill to try.",
  },
  {
    id: "coaching",
    name: "The coach's corner",
    href: "/coaching/",
    line: "Who Erkan works beside: Zarb and the Liquidity Lab, and TMade Alex.",
  },
  { id: "film", name: "The film room", href: "/film/", line: "Every stream, short and video on the channel, by date." },
  /*
   * The hall off the table. "Shout-outs" is a plain word for the room: it is not a quotation of anyone. It is kept
   * for Erkan, to use as Erkan likes (src/data/shoutouts.ts).
   */
  {
    id: "shoutouts",
    name: "Shout-outs",
    href: "/shout-outs/",
    line: "A wall of empty frames, for Erkan to use as Erkan likes.",
    kept: true,
  },
  {
    id: "story",
    name: "The story",
    href: "/story/",
    line: "What the record shows. The telling is kept for Erkan.",
    kept: true,
  },
  { id: "spare", name: "The spare room", line: "Whatever comes next.", kept: true },
  { id: "letterbox", name: "The letterbox", href: "/contact/", line: "Where to find Erkan." },
  { id: "pantry", name: "The pantry", href: "/pantry/", line: "Lost? You are never lost in this house." },
];

export const room = (id: RoomId): Room => rooms.find((r) => r.id === id) as Room;
