/*
 * The house in three dimensions, as numbers. No word a visitor reads is here.
 *
 * Everything is raised from the plan in src/plan/geometry.ts, so the plan and
 * the house cannot disagree: the walls stand on the plan's own lines, the
 * furniture stands where the plan draws it, and each door hangs on the plan's
 * hinge. Seen straight from above, with the walls flat, this is the plan.
 *
 * Units are the plan's own. x runs left to right, z runs from the back of the
 * house (the top of the plan) to the front, and y is height above the floor.
 * Nothing here touches three.js: it is plain arrays, built once.
 */
import type { RoomId } from "@/data/rooms";
import {
  boxes,
  doors,
  frames,
  frontStep,
  labels,
  letterbox,
  route,
  views,
  walls,
  type Door,
  type PlanRoom,
} from "@/plan/geometry";

/** The middle of the house on the plan, which is the middle of the scene. */
export const CX = 600;
export const CZ = 370;
/** How tall the walls stand, and how thick they are. Low, so every room can be seen into, as in a model. */
export const WALL = 74;
export const THICK = 9;

type V = [number, number, number];

/** Triangles with a normal for each corner, ready for a buffer. */
export interface Solid {
  pos: number[];
  nrm: number[];
}

const solid = (): Solid => ({ pos: [], nrm: [] });

/** A plan point at a height, in scene units. */
const at = (x: number, y: number, h = 0): V => [x - CX, h, y - CZ];

function sub(a: V, b: V): V {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function cross(a: V, b: V): V {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function norm(a: V): V {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

/** One triangle, turned to face `out`, with a normal at each corner. */
function tri(s: Solid, a: V, b: V, c: V, na: V, nb: V, nc: V, out: V) {
  const face = cross(sub(b, a), sub(c, a));
  const flip = face[0] * out[0] + face[1] * out[1] + face[2] * out[2] < 0;
  const [p, q, r] = flip ? [a, c, b] : [a, b, c];
  const [np, nq, nr] = flip ? [na, nc, nb] : [na, nb, nc];
  s.pos.push(...p, ...q, ...r);
  s.nrm.push(...np, ...nq, ...nr);
}

/** A flat four-cornered face. */
function quad(s: Solid, a: V, b: V, c: V, d: V, n: V) {
  tri(s, a, b, c, n, n, n, n);
  tri(s, a, c, d, n, n, n, n);
}

/** A box: its four sides into `sides`, its top into `top` (or into `sides` too). Never a bottom: it stands on the floor. */
function box(sides: Solid, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, top: Solid = sides) {
  quad(top, [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [0, 1, 0]);
  quad(sides, [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0]);
  quad(sides, [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0], [-1, 0, 0]);
  quad(sides, [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x0, y0, z1], [0, 0, 1]);
  quad(sides, [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [0, 0, -1]);
}

/** A standing cylinder with a lid. */
function drum(s: Solid, cx: number, cz: number, r: number, y0: number, y1: number, n = 14) {
  for (let i = 0; i < n; i += 1) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    const p0: V = [cx + r * Math.cos(a0), 0, cz + r * Math.sin(a0)];
    const p1: V = [cx + r * Math.cos(a1), 0, cz + r * Math.sin(a1)];
    const n0: V = [Math.cos(a0), 0, Math.sin(a0)];
    const n1: V = [Math.cos(a1), 0, Math.sin(a1)];
    const mid: V = norm([n0[0] + n1[0], 0, n0[2] + n1[2]]);
    const a: V = [p0[0], y0, p0[2]];
    const b: V = [p0[0], y1, p0[2]];
    const c: V = [p1[0], y1, p1[2]];
    const d: V = [p1[0], y0, p1[2]];
    tri(s, a, b, c, n0, n0, n1, mid);
    tri(s, a, c, d, n0, n1, n1, mid);
    tri(s, [cx, y1, cz], b, c, [0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]);
  }
}

/** A ball resting on the floor (the body of a kettlebell). */
function ball(s: Solid, cx: number, cz: number, r: number, lift = 0) {
  const rings = 8;
  const segs = 14;
  const cy = r + lift;
  const p = (i: number, j: number): V => {
    const th = (i / rings) * Math.PI;
    const ph = (j / segs) * Math.PI * 2;
    return [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
  };
  for (let i = 0; i < rings; i += 1) {
    for (let j = 0; j < segs; j += 1) {
      const n = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)];
      const v = n.map((q) => [cx + q[0] * r, cy + q[1] * r, cz + q[2] * r] as V);
      const out = norm([n[0][0] + n[2][0], n[0][1] + n[2][1], n[0][2] + n[2][2]]);
      tri(s, v[0], v[1], v[2], n[0], n[1], n[2], out);
      tri(s, v[0], v[2], v[3], n[0], n[2], n[3], out);
    }
  }
}

/** A ring standing upright, facing the front of the house (the handle of a kettlebell). */
function hoop(s: Solid, cx: number, cy: number, cz: number, big: number, small: number) {
  const segs = 14;
  const sides = 6;
  const p = (i: number, j: number): [V, V] => {
    /* Only the upper half of the ring: the lower half is inside the ball. */
    const u = (i / segs) * Math.PI;
    const v = (j / sides) * Math.PI * 2;
    const ring: V = [Math.cos(u), Math.sin(u), 0];
    const n: V = [ring[0] * Math.cos(v), ring[1] * Math.cos(v), Math.sin(v)];
    return [[cx + ring[0] * big + n[0] * small, cy + ring[1] * big + n[1] * small, cz + n[2] * small], n];
  };
  for (let i = 0; i < segs; i += 1) {
    for (let j = 0; j < sides; j += 1) {
      const [a, na] = p(i, j);
      const [b, nb] = p(i + 1, j);
      const [c, nc] = p(i + 1, j + 1);
      const [d, nd] = p(i, j + 1);
      const out = norm([na[0] + nc[0], na[1] + nc[1], na[2] + nc[2]]);
      tri(s, a, b, c, na, nb, nc, out);
      tri(s, a, c, d, na, nc, nd, out);
    }
  }
}

/** A wheel on its side, turning about a line from left to right (a plate on a bar). */
function wheel(s: Solid, cx: number, cy: number, cz: number, r: number, half: number, n = 16) {
  for (let i = 0; i < n; i += 1) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    const n0: V = [0, Math.cos(a0), Math.sin(a0)];
    const n1: V = [0, Math.cos(a1), Math.sin(a1)];
    const mid: V = norm([0, n0[1] + n1[1], n0[2] + n1[2]]);
    const p = (x: number, q: V): V => [x, cy + q[1] * r, cz + q[2] * r];
    tri(s, p(cx - half, n0), p(cx + half, n0), p(cx + half, n1), n0, n0, n1, mid);
    tri(s, p(cx - half, n0), p(cx + half, n1), p(cx - half, n1), n0, n1, n1, mid);
    for (const [x, f] of [[cx + half, 1], [cx - half, -1]] as const) {
      const face: V = [f, 0, 0];
      tri(s, [x, cy, cz], p(x, n0), p(x, n1), face, face, face, face);
    }
  }
}

/* ---------- lines: pairs of points, drawn in chalk ---------- */

type Lines = number[];

function seg(l: Lines, a: V, b: V) {
  l.push(...a, ...b);
}

function boxEdges(l: Lines, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, floor = true) {
  const ys = floor ? [y0 + 0.4, y1] : [y1];
  for (const y of ys) {
    seg(l, [x0, y, z0], [x1, y, z0]);
    seg(l, [x1, y, z0], [x1, y, z1]);
    seg(l, [x1, y, z1], [x0, y, z1]);
    seg(l, [x0, y, z1], [x0, y, z0]);
  }
  for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) seg(l, [x, y0, z], [x, y1, z]);
}

function ring(l: Lines, cx: number, y: number, cz: number, r: number, n = 20) {
  for (let i = 0; i < n; i += 1) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    seg(l, [cx + r * Math.cos(a0), y, cz + r * Math.sin(a0)], [cx + r * Math.cos(a1), y, cz + r * Math.sin(a1)]);
  }
}

/** A path on the floor, from plan points. */
function trace(l: Lines, pts: [number, number][], h = 0.6) {
  for (let i = 0; i < pts.length - 1; i += 1) seg(l, at(pts[i][0], pts[i][1], h), at(pts[i + 1][0], pts[i + 1][1], h));
}

function bezier(a: [number, number], b: [number, number], c: [number, number], d: [number, number], n = 14) {
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const u = 1 - t;
    out.push([
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
    ]);
  }
  return out;
}

/* ---------- the house ---------- */

export interface House {
  /** Iron: the faces of the walls and of everything that stands in the rooms. */
  iron: Solid;
  /** Chalk: the tops of the walls. From above, these are the plan's own lines. */
  tops: Solid;
  /** The outlines of the walls, in chalk. */
  chalk: Lines;
  /** The outlines of the furniture, and what is drawn on the floor and on the stove. */
  soft: Lines;
  /** Dashed: each door's swing, and the line round a kept room. */
  dashed: Lines;
  /** The floor of the house, inside its outer walls. */
  floor: { x0: number; z0: number; x1: number; z1: number };
  /** The burner with the pilot lit, and the flame above it. */
  stove: V;
}

/** The plan in 3D. Heights only: everything else comes from the plan. */
export function raise(kept: Partial<Record<PlanRoom, boolean>>): House {
  const iron = solid();
  const tops = solid();
  const chalk: Lines = [];
  const soft: Lines = [];
  const dashed: Lines = [];

  /* The walls: each plan line stood up, a little longer at each end so the corners close. */
  for (const [x1, y1, x2, y2] of walls) {
    const ax = Math.min(x1, x2) - THICK / 2;
    const bx = Math.max(x1, x2) + THICK / 2;
    const az = Math.min(y1, y2) - THICK / 2;
    const bz = Math.max(y1, y2) + THICK / 2;
    box(iron, ax - CX, 0, az - CZ, bx - CX, WALL, bz - CZ, tops);
    boxEdges(chalk, ax - CX, 0, az - CZ, bx - CX, WALL, bz - CZ);
  }

  /* Something that stands in a room: a plan rectangle raised to a height. */
  const block = (x: number, y: number, w: number, d: number, h: number, lift = 0) => {
    box(iron, x - CX, lift, y - CZ, x + w - CX, lift + h, y + d - CZ);
    boxEdges(soft, x - CX, lift, y - CZ, x + w - CX, lift + h, y + d - CZ, lift === 0);
  };
  const stool = (x: number, y: number, r: number, h: number, lift = 0) => {
    drum(iron, x - CX, y - CZ, r, lift, h);
    ring(soft, x - CX, h, y - CZ, r, 16);
    ring(soft, x - CX, lift + 0.5, y - CZ, r, 16);
  };

  /* The training floor: a mat, two kettlebells, a bar with its plates. */
  block(250, 196, 150, 92, 3);
  for (const [x, y, r] of [[120, 158, 19], [182, 176, 13]] as const) {
    ball(iron, x - CX, y - CZ, r);
    hoop(iron, x - CX, r * 1.75, y - CZ, r * 0.62, r * 0.17);
    ring(soft, x - CX, 0.6, y - CZ, r, 18);
  }
  {
    const bar = at(86, 272, 14);
    const end = at(214, 272, 14);
    seg(soft, bar, end);
    for (const [x, r] of [[96, 14], [108, 10], [192, 10], [204, 14]] as const) {
      const c = at(x, 272, 14);
      for (let i = 0; i < 16; i += 1) {
        const a0 = (i / 16) * Math.PI * 2;
        const a1 = ((i + 1) / 16) * Math.PI * 2;
        seg(soft, [c[0], c[1] + r * Math.cos(a0), c[2] + r * Math.sin(a0)], [c[0], c[1] + r * Math.cos(a1), c[2] + r * Math.sin(a1)]);
      }
      wheel(iron, c[0], c[1], c[2], r, 2.2);
    }
  }

  /* The desk: a desk, three screens standing on it, a chair. */
  block(530, 112, 180, 58, 34);
  for (const [x, back] of [[544, 116], [597, 113], [650, 116]] as const) block(x, back, 46, 5, 30, 34);
  stool(620, 206, 15, 20);

  /* The film room: a screen on the far wall, and three rows of seats facing it. */
  block(1128, 96, 8, 180, 56, 10);
  for (const x of [900, 960, 1020]) for (const y of [112, 160, 208]) block(x, y, 28, 30, 18);

  /* The coach's corner: a board on the wall, and a play drawn on the floor. */
  block(60, 424, 9, 190, 52, 12);
  for (const [x, y] of [[132, 462], [192, 512], [132, 566]]) {
    trace(soft, [[x, y], [x + 16, y + 16]]);
    trace(soft, [[x + 16, y], [x, y + 16]]);
  }
  ring(soft, 238 - CX, 0.6, 452 - CZ, 9, 14);
  ring(soft, 262 - CX, 0.6, 604 - CZ, 9, 14);
  trace(soft, bezier([156, 470], [210, 470], [214, 540], [252, 546]));
  trace(soft, [[240, 537], [252, 546], [239, 553]]);

  /* The table: a long table with six chairs, and the stove with the pilot lit. */
  block(450, 466, 200, 84, 32);
  for (const x of [480, 550, 620]) for (const y of [448, 568]) stool(x, y, 11, 19);
  block(378, 358, 92, 58, 40);
  for (const [x, y] of [[401, 377], [447, 377], [401, 400], [447, 400]]) ring(soft, x - CX, 40.6, y - CZ, 9, 14);

  /* The pantry: two shelves of jars. */
  for (const [y, h] of [[346, 26], [380, 12]] as const) {
    block(822, y, 84, 8, 2, h);
    for (const [i, x] of [828, 846, 864, 886].entries()) stool(x + 5, y + 4, 4.5, h + 2 + 8 + (i % 2) * 4, h + 2);
  }

  /* The hall: frames hung on the wall. They hang empty, kept for whoever Erkan names. */
  for (const [x, y, w, d] of frames) block(x, y - 4, w, d - 3, 24, 30);

  /* The story: a chair and a small table, set aside for Erkan. */
  block(1068, 420, 52, 52, 22);
  block(1068, 420, 52, 10, 40);
  stool(1036, 446, 11, 18);

  /* Each door's swing, drawn on the floor as the plan draws it. */
  for (const d of doors) {
    const a0 = Math.atan2(d.cy, d.cx);
    let a1 = Math.atan2(d.oy, d.ox);
    if (a1 - a0 > Math.PI) a1 -= Math.PI * 2;
    if (a0 - a1 > Math.PI) a1 += Math.PI * 2;
    const pts: [number, number][] = [];
    for (let i = 0; i <= 12; i += 1) {
      const a = a0 + ((a1 - a0) * i) / 12;
      pts.push([d.hx + d.w * Math.cos(a), d.hy + d.w * Math.sin(a)]);
    }
    trace(dashed, pts, 0.5);
  }

  /* A kept room: a dashed line round the inside of its walls. */
  for (const id of Object.keys(kept) as PlanRoom[]) {
    if (!kept[id]) continue;
    const b = boxes[id];
    trace(dashed, [[b.x + 16, b.y + 16], [b.x + b.w - 16, b.y + 16], [b.x + b.w - 16, b.y + b.h - 16], [b.x + 16, b.y + b.h - 16], [b.x + 16, b.y + 16]], 0.5);
  }

  /* The letterbox, outside, by the front door. */
  block(letterbox.x, letterbox.y, letterbox.w, letterbox.h, 30);

  return {
    iron,
    tops,
    chalk,
    soft,
    dashed,
    floor: { x0: 40 - CX, z0: 40 - CZ, x1: 1160 - CX, z1: 700 - CZ },
    stove: at(447, 377, 40),
  };
}

/* ---------- the doors ---------- */

/** The angle of a door leaf about its hinge, in the scene's turn (radians about the upright). */
export function leafAngle(d: Door, open: number): number {
  /* The plan draws a shut door at 70 per cent of its swing, as if left ajar; open is open. */
  const shut = Math.atan2(-d.cy, d.cx);
  let wide = Math.atan2(-d.oy, d.ox);
  if (wide - shut > Math.PI) wide -= Math.PI * 2;
  if (shut - wide > Math.PI) wide += Math.PI * 2;
  const ajar = wide + (shut - wide) * 0.7;
  return ajar + (wide - ajar) * open;
}

/** Write one door leaf, turned to `angle`, into a buffer of positions and one of normals. */
export function leaf(d: Door, angle: number, pos: Float32Array, nrm: Float32Array, offset: number, rise: number) {
  const s = solid();
  const w = d.w - 4;
  const h = (WALL - 6) * rise;
  const c = Math.cos(angle);
  const n = Math.sin(angle);
  const hx = d.hx - CX;
  const hz = d.hy - CZ;
  /* The leaf lies along (c, -n) on the floor from the hinge, 4 units thick. */
  const along: V = [c, 0, -n];
  const across: V = [n * 2, 0, c * 2];
  const p = (a: number, y: number, side: number): V => [hx + along[0] * a + across[0] * side, y, hz + along[2] * a + across[2] * side];
  const out: V = [across[0] / 2, 0, across[2] / 2];
  const back: V = [-out[0], 0, -out[2]];
  quad(s, p(0, 0, 1), p(0, h, 1), p(w, h, 1), p(w, 0, 1), out);
  quad(s, p(0, 0, -1), p(0, h, -1), p(w, h, -1), p(w, 0, -1), back);
  quad(s, p(w, 0, -1), p(w, h, -1), p(w, h, 1), p(w, 0, 1), along);
  quad(s, p(0, h, -1), p(0, h, 1), p(w, h, 1), p(w, h, -1), [0, 1, 0]);
  pos.set(s.pos, offset);
  nrm.set(s.nrm, offset);
  const edges: number[] = [];
  seg(edges, p(0, 0, 0), p(0, h, 0));
  seg(edges, p(0, h, 0), p(w, h, 0));
  seg(edges, p(w, h, 0), p(w, 0, 0));
  return { count: s.pos.length, edges };
}

/** How many numbers one leaf writes: four faces, two triangles each, three corners, three numbers. */
export const LEAF = 4 * 2 * 3 * 3;

/* ---------- the walk ---------- */

export interface Stop {
  id: RoomId;
  /** What the walk looks at, on the floor. */
  look: [number, number];
  /** Where the visitor stands: the plan's own "You are here" spot in that room, kept clear of the wall in front. */
  here: [number, number];
  /** How big the view must be: the room's width and depth. */
  span: [number, number];
  side: number;
  steep: number;
  /** The side on a tall, narrow screen. */
  tall: number;
}

/** One stop for each place on the way through the house, in order. */
export function stops(): Stop[] {
  return route.map((id) => {
    const { side, steep, tall = side, nudge = [0, 0] } = views[id];
    const v = { side, steep, tall };
    if (id === "door") {
      return { id, look: [600 - CX, 395 - CZ], here: [frontStep[0] - CX, frontStep[1] - CZ], span: [1180, 760], ...v };
    }
    if (id === "letterbox") {
      const lx = letterbox.x + letterbox.w / 2;
      const ly = letterbox.y + letterbox.h / 2;
      /* The visitor stands in front of the letterbox, with the front of the house behind it. */
      return { id, look: [lx - 30 - CX, ly - 110 - CZ], here: [lx - CX, ly + 24 - CZ], span: [560, 380], ...v };
    }
    const b = boxes[id as PlanRoom];
    const h = labels[id as PlanRoom].here;
    /* A wall in front hides the floor just behind it: the visitor's spot stays far enough in to be seen. */
    const hz = Math.min(h[1], b.y + b.h - 70);
    return {
      id,
      look: [b.x + b.w / 2 + nudge[0] - CX, b.y + b.h / 2 + nudge[1] - CZ],
      here: [h[0] - CX, hz - CZ],
      span: [Math.max(b.w, 230) + 70, Math.max(b.h, 190) + 70],
      ...v,
    };
  });
}

/** Which door belongs to which stop, so it can open as the walk reaches it. */
export function doorStops(list: Stop[]): number[] {
  return doors.map((d) => list.findIndex((s) => s.id === d.room));
}
