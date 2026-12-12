/*
 * The plan of the house, as numbers. No word a visitor reads is in this file:
 * the names of the rooms are in src/data/rooms.ts.
 *
 * The drawing is 1200 wide and 760 tall. A wall is a straight line; a gap in a
 * wall is a doorway. A door is a leaf hung at a hinge: `c` is the way the leaf
 * lies when it is shut, `o` the way it lies when it is open.
 */
import type { RoomId } from "@/data/rooms";

export const VIEW = { w: 1200, h: 760 };

export interface Box { x: number; y: number; w: number; h: number }

/** The rooms that have a floor on the plan. */
export type PlanRoom = Exclude<RoomId, "door" | "letterbox">;

export const boxes: Record<PlanRoom, Box> = {
  training: { x: 40, y: 40, w: 400, h: 290 },
  desk: { x: 440, y: 40, w: 360, h: 290 },
  film: { x: 800, y: 40, w: 360, h: 290 },
  coaching: { x: 40, y: 330, w: 300, h: 370 },
  table: { x: 340, y: 330, w: 420, h: 370 },
  pantry: { x: 760, y: 330, w: 160, h: 140 },
  /* The hall off the table: through the open archway, between the pantry and the two kept rooms. */
  shoutouts: { x: 760, y: 470, w: 160, h: 230 },
  story: { x: 920, y: 330, w: 240, h: 190 },
  spare: { x: 920, y: 520, w: 240, h: 180 },
};

/** Every wall, as x1 y1 x2 y2. Gaps between them are the doorways. */
export const walls: [number, number, number, number][] = [
  // the outside
  [40, 40, 1160, 40], [1160, 40, 1160, 700], [40, 40, 40, 700],
  [40, 700, 520, 700], [580, 700, 1160, 700],
  // between the upper rooms and the lower
  [40, 330, 360, 330], [420, 330, 560, 330], [620, 330, 1160, 330],
  // training | desk (an open archway), desk | film
  [440, 40, 440, 150], [440, 210, 440, 330],
  [800, 40, 800, 150], [800, 210, 800, 330],
  // coach's corner | table
  [340, 330, 340, 480], [340, 540, 340, 700],
  // table | pantry, table | hall (an open archway)
  [760, 330, 760, 372], [760, 422, 760, 540], [760, 640, 760, 700],
  // pantry and hall | story and spare room
  [920, 330, 920, 470], [920, 520, 920, 580], [920, 630, 920, 700],
  [760, 470, 920, 470], [920, 520, 1160, 520],
];

export interface Door {
  /** The room this door lets into. Pointing at the room swings it. */
  room: PlanRoom;
  hx: number; hy: number;
  cx: number; cy: number;
  ox: number; oy: number;
  w: number;
}

export const doors: Door[] = [
  { room: "training", hx: 360, hy: 330, cx: 1, cy: 0, ox: 0, oy: -1, w: 60 },
  { room: "desk", hx: 620, hy: 330, cx: -1, cy: 0, ox: 0, oy: -1, w: 60 },
  { room: "film", hx: 800, hy: 150, cx: 0, cy: 1, ox: 1, oy: 0, w: 60 },
  { room: "coaching", hx: 340, hy: 480, cx: 0, cy: 1, ox: -1, oy: 0, w: 60 },
  { room: "pantry", hx: 760, hy: 372, cx: 0, cy: 1, ox: 1, oy: 0, w: 50 },
  { room: "story", hx: 920, hy: 470, cx: 0, cy: 1, ox: 1, oy: 0, w: 50 },
  { room: "spare", hx: 920, hy: 630, cx: 0, cy: -1, ox: 1, oy: 0, w: 50 },
  // the front door opens straight onto the table
  { room: "table", hx: 520, hy: 700, cx: 1, cy: 0, ox: 0, oy: -1, w: 60 },
];

/** Where a room's name is written, and where "You are here" sits in it. */
export const labels: Record<PlanRoom, { x: number; y: number; here: [number, number]; left?: boolean }> = {
  training: { x: 62, y: 82, here: [300, 150] },
  desk: { x: 462, y: 82, here: [690, 240] },
  film: { x: 822, y: 82, here: [980, 290] },
  coaching: { x: 62, y: 372, here: [270, 400] },
  table: { x: 492, y: 640, here: [550, 610] },
  pantry: { x: 800, y: 458, here: [892, 426] },
  /* The hall is narrow: "You are here" is written to the left, through the open archway. */
  shoutouts: { x: 778, y: 528, here: [836, 598], left: true },
  story: { x: 942, y: 372, here: [1010, 470] },
  spare: { x: 942, y: 562, here: [1040, 640] },
};

/*
 * Where a room's name is written when the plan is turned on its side for a
 * tall screen. The drawing turns a quarter to the right; the words stay
 * upright, so each starts at the top left of its room as it now stands.
 * The numbers are on the plan as drawn (before the turn).
 */
const corner = (id: PlanRoom): [number, number] => [boxes[id].x + 42, boxes[id].y + boxes[id].h - 22];
export const turned: Record<PlanRoom, { name: [number, number]; note?: [number, number]; small?: boolean; here?: [number, number] }> = {
  training: { name: corner("training") },
  desk: { name: corner("desk") },
  film: { name: corner("film") },
  /* Clear of the board on the wall. */
  coaching: { name: [110, 678] },
  table: { name: corner("table") },
  /* "Lost?" goes under the name here, where the shelves leave room. */
  pantry: { name: [802, 448], note: [828, 448] },
  /* Turned, "You are here" starts by the hall's own wall, under the name and its note, and ends before the frames. */
  shoutouts: { name: corner("shoutouts"), here: [876, 676] },
  /* Turned, these two stand side by side and are narrow: their names are written smaller. */
  story: { name: corner("story"), small: true },
  spare: { name: corner("spare"), small: true },
};

/*
 * The frames on the hall's wall: x, y, width and depth on the plan. They hang empty: the hall is Shout-outs, a
 * room kept for Erkan, and a frame is filled when Erkan names someone. The plan and the walk both draw them
 * from here.
 */
export const frames: [number, number, number, number][] = [
  [778, 478, 36, 7],
  [822, 478, 36, 7],
  [866, 478, 36, 7],
];

/** Outside the front door: where a visitor stands on arriving, and the letterbox beside it. */
export const frontStep: [number, number] = [550, 730];
export const letterbox: Box = { x: 690, y: 716, w: 34, h: 20 };

/*
 * The way through the house, for the walk on the first screen: in at the front
 * door, round the house room by room, and out past the letterbox. Each room is
 * next to the one before it, so the walk never jumps across the house.
 */
export const route: RoomId[] = ["door", "table", "coaching", "training", "desk", "film", "story", "spare", "shoutouts", "pantry", "letterbox"];

/*
 * How the walk looks at each room: from which side (degrees round from the
 * front of the house: below 0 from the left, above 0 from the right), and how
 * steeply (degrees above the floor). The walk turns a little towards each
 * room's own door, never so far that the plan's top stops being the top.
 * `tall` is the side used on a tall, narrow screen, where it differs; `nudge`
 * moves the point looked at, in plan units.
 */
export const views: Record<RoomId, { side: number; steep: number; tall?: number; nudge?: [number, number] }> = {
  /* On a tall screen the house is first seen from its right-hand side, the way the plan turns to fit a phone. */
  door: { side: 0, steep: 48, tall: 90 },
  table: { side: 0, steep: 52, nudge: [0, 34] },
  coaching: { side: 26, steep: 54 },
  training: { side: 12, steep: 54 },
  desk: { side: -8, steep: 62 },
  film: { side: -26, steep: 54 },
  story: { side: -22, steep: 60 },
  spare: { side: -22, steep: 60 },
  shoutouts: { side: -20, steep: 64 },
  pantry: { side: -18, steep: 64 },
  letterbox: { side: 10, steep: 44 },
};
