/*
 * What is drawn on a real thing's surfaces, in chalk, on a canvas: the desk's
 * three screens, the clock's face, the chalk dust by the kettlebells, and
 * each room's own plan on its floor.
 *
 * The screens are drawings. Their candles come from a fixed list of made-up
 * steps, the same every time, and stand for no market and no day. A candle
 * that closed up is hollow; one that closed down is filled. No red, no green,
 * no numbers and no names.
 */
import { boxes, doors, labels, walls, type PlanRoom } from "@/plan/geometry";
import { seeded } from "./kit";

function steps(seed: number, n: number, drift: (i: number) => number) {
  const rnd = seeded(seed);
  const out: { o: number; c: number; h: number; l: number }[] = [];
  let p = 0.5;
  for (let i = 0; i < n; i += 1) {
    const o = p;
    const c = Math.max(0.06, Math.min(0.94, o + drift(i) + (rnd() - 0.5) * 0.09));
    out.push({ o, c, h: Math.max(o, c) + rnd() * 0.045, l: Math.min(o, c) - rnd() * 0.045 });
    p = c;
  }
  return out;
}

/** A chalk line has a grain: drawn twice, a little apart, the second fainter. */
function chalk(g: CanvasRenderingContext2D, draw: () => void, width: number, colour: string, alpha = 1) {
  g.strokeStyle = colour;
  g.lineWidth = width;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.globalAlpha = alpha;
  draw();
  g.stroke();
  g.globalAlpha = alpha * 0.35;
  g.save();
  g.translate(0.8, 0.6);
  draw();
  g.stroke();
  g.restore();
  g.globalAlpha = 1;
}

/** Fine dust over a drawing, so chalk never reads as a printed line. */
function dust(g: CanvasRenderingContext2D, w: number, h: number, colour: string, n: number, seed: number) {
  const rnd = seeded(seed);
  g.fillStyle = colour;
  for (let i = 0; i < n; i += 1) {
    g.globalAlpha = 0.04 + rnd() * 0.08;
    g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 1.5, 1 + rnd() * 1.5);
  }
  g.globalAlpha = 1;
}

export interface Ink {
  ground: string;
  ink: string;
  soft: string;
  note: string;
}

/** One screen. `kind`: a candle chart, a longer chart of a session, or a ladder of resting orders. */
export function drawScreen(g: CanvasRenderingContext2D, w: number, h: number, kind: "candles" | "session" | "ladder", ink: Ink) {
  g.fillStyle = ink.ground;
  g.fillRect(0, 0, w, h);
  const pad = w * 0.045;
  /* A faint frame of panes, as a trading screen is laid out. */
  chalk(g, () => {
    g.beginPath();
    g.rect(pad * 0.5, pad * 0.5, w - pad, h - pad);
  }, 1.5, ink.note, 0.35);

  if (kind === "ladder") {
    /* A ladder: a column of price rows, resting orders to either side as bars, and the last price as a band. */
    const rows = 22;
    const top = pad * 1.3;
    const rh = (h - top * 2) / rows;
    const mid = w * 0.5;
    const rnd = seeded(31);
    g.fillStyle = ink.soft;
    g.globalAlpha = 0.09;
    g.fillRect(pad, top + rh * 11, w - pad * 2, rh);
    g.globalAlpha = 1;
    for (let i = 0; i < rows; i += 1) {
      const y = top + i * rh;
      chalk(g, () => {
        g.beginPath();
        g.moveTo(mid - w * 0.06, y + rh / 2);
        g.lineTo(mid + w * 0.06, y + rh / 2);
      }, rh * 0.18, ink.note, 0.6);
      const near = 1 - Math.abs(i - 11) / 11;
      const len = (0.12 + rnd() * 0.26 + near * 0.1) * w * 0.4;
      const left = i >= 11;
      g.fillStyle = left ? ink.ink : "transparent";
      chalk(g, () => {
        g.beginPath();
        if (left) g.rect(mid - w * 0.09 - len, y + rh * 0.22, len, rh * 0.56);
        else g.rect(mid + w * 0.09, y + rh * 0.22, len, rh * 0.56);
      }, 2, ink.ink, 0.85);
      if (left) {
        g.globalAlpha = 0.5;
        g.fillRect(mid - w * 0.09 - len, y + rh * 0.22, len, rh * 0.56);
        g.globalAlpha = 1;
      }
    }
    dust(g, w, h, ink.ink, 900, 3);
    return;
  }

  const n = kind === "candles" ? 34 : 58;
  const k = steps(kind === "candles" ? 20261202 : 20261203, n, kind === "candles"
    ? (i) => (i < n * 0.45 ? 0.012 : i < n * 0.6 ? -0.024 : 0.018)
    : (i) => Math.sin(i / 7) * 0.012 + (i > n * 0.7 ? 0.01 : 0));
  const left = pad * 1.4;
  const right = w - pad * (kind === "candles" ? 1.4 : 4.2);
  const top = pad * 1.5;
  const bottom = h - pad * (kind === "candles" ? 1.5 : 3.2);
  const step = (right - left) / n;
  const Y = (v: number) => bottom - v * (bottom - top);
  /* Two levels across the chart, dashed. */
  g.setLineDash([10, 14]);
  chalk(g, () => {
    g.beginPath();
    g.moveTo(left, Y(0.72));
    g.lineTo(right, Y(0.72));
    g.moveTo(left, Y(0.28));
    g.lineTo(right, Y(0.28));
  }, 1.6, ink.note, 0.7);
  g.setLineDash([]);
  k.forEach((c, i) => {
    const x = left + i * step + step / 2;
    const up = c.c >= c.o;
    const bw = step * 0.56;
    chalk(g, () => {
      g.beginPath();
      g.moveTo(x, Y(c.h));
      g.lineTo(x, Y(Math.max(c.o, c.c)));
      g.moveTo(x, Y(Math.min(c.o, c.c)));
      g.lineTo(x, Y(c.l));
      g.rect(x - bw / 2, Y(Math.max(c.o, c.c)), bw, Math.max(2, Math.abs(Y(c.o) - Y(c.c))));
    }, kind === "candles" ? 2.4 : 1.8, ink.ink, 0.95);
    if (!up) {
      g.fillStyle = ink.ink;
      g.globalAlpha = 0.8;
      g.fillRect(x - bw / 2, Y(Math.max(c.o, c.c)), bw, Math.max(2, Math.abs(Y(c.o) - Y(c.c))));
      g.globalAlpha = 1;
    }
  });
  if (kind === "session") {
    /* A strip of volume along the foot, and a scale of ticks down the right side. No numbers. */
    const rnd = seeded(77);
    k.forEach((_, i) => {
      const x = left + i * step + step * 0.22;
      const v = (0.2 + rnd() * 0.8) * pad * 1.6;
      g.fillStyle = ink.soft;
      g.globalAlpha = 0.45;
      g.fillRect(x, h - pad * 1.1 - v, step * 0.56, v);
    });
    g.globalAlpha = 1;
    for (let i = 0; i <= 8; i += 1) {
      const y = top + (i * (bottom - top)) / 8;
      chalk(g, () => {
        g.beginPath();
        g.moveTo(right + pad * 0.8, y);
        g.lineTo(right + pad * 1.5, y);
      }, 1.5, ink.note, 0.8);
    }
  }
  dust(g, w, h, ink.ink, 1400, kind.length);
}

/** The clock's face: chalk, with iron ticks. The hands are the stage's. */
export function drawDial(g: CanvasRenderingContext2D, s: number, face: string, tick: string) {
  g.fillStyle = face;
  g.beginPath();
  g.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = tick;
  g.lineCap = "butt";
  for (let i = 0; i < 60; i += 1) {
    const a = (i / 60) * Math.PI * 2;
    const big = i % 5 === 0;
    const r0 = s * (big ? 0.37 : 0.42);
    const r1 = s * 0.46;
    g.lineWidth = big ? s * 0.022 : s * 0.008;
    g.beginPath();
    g.moveTo(s / 2 + Math.sin(a) * r0, s / 2 - Math.cos(a) * r0);
    g.lineTo(s / 2 + Math.sin(a) * r1, s / 2 - Math.cos(a) * r1);
    g.stroke();
  }
}

/** Plan units to centimetres. The plan's desk is 180 wide; a real one is 160. Every room is drawn at this measure. */
export const PLAN_CM = 160 / 180;

/** The part of a room's floor that is drawn on: which room, the plan point under the middle of the stage, and how far. */
export interface FloorPlan {
  room: PlanRoom;
  origin: [number, number];
  /** Centimetres: x from, x to, z from, z to. */
  span: [number, number, number, number];
  /** Dots to a centimetre. */
  px: number;
  /** The back wall stands up on the stage, so its line is not drawn on the floor as well. */
  stood: boolean;
}

/**
 * A room as the plan draws it, on its own floor: the walls in chalk, each door and its swing, the open archways, and
 * the room's name in the hand. The pilot ("You are here") is not drawn: the stage lights it.
 */
export function drawFloorPlan(g: CanvasRenderingContext2D, f: FloorPlan, ink: string, note: string, name: string, hand: string) {
  const [x0, , z0] = f.span;
  const px = f.px;
  const P = (x: number, y: number): [number, number] => [((x - f.origin[0]) * PLAN_CM - x0) * px, ((y - f.origin[1]) * PLAN_CM - z0) * px];
  const room = boxes[f.room];
  const inside = (x: number, y: number) => x >= room.x - 70 && x <= room.x + room.w + 70 && y >= room.y - 30 && y <= room.y + room.h + 70;
  g.clearRect(0, 0, g.canvas.width, g.canvas.height);
  for (const [a, b, c, d] of walls) {
    if (!inside(a, b) && !inside(c, d)) continue;
    if (f.stood && b === room.y && d === room.y) continue;
    const p = P(a, b);
    const q = P(c, d);
    chalk(g, () => {
      g.beginPath();
      g.moveTo(p[0], p[1]);
      g.lineTo(q[0], q[1]);
    }, 5 * PLAN_CM * px, ink, 0.9);
  }
  for (const d of doors) {
    if (!inside(d.hx, d.hy)) continue;
    const h = P(d.hx, d.hy);
    const r = d.w * PLAN_CM * px;
    const shut = Math.atan2(d.cy, d.cx);
    let open = Math.atan2(d.oy, d.ox);
    if (open - shut > Math.PI) open -= Math.PI * 2;
    if (shut - open > Math.PI) open += Math.PI * 2;
    g.setLineDash([4 * px, 6 * px]);
    chalk(g, () => {
      g.beginPath();
      g.arc(h[0], h[1], r, Math.min(shut, open), Math.max(shut, open));
    }, 1.5 * PLAN_CM * px, note, 0.85);
    g.setLineDash([]);
    chalk(g, () => {
      g.beginPath();
      g.moveTo(h[0], h[1]);
      g.lineTo(h[0] + Math.cos(open) * r, h[1] + Math.sin(open) * r);
    }, 4 * PLAN_CM * px, ink, 0.9);
  }
  const l = labels[f.room];
  const at = P(l.x, l.y);
  g.fillStyle = ink;
  g.globalAlpha = 0.92;
  g.font = `${20 * PLAN_CM * px}px ${hand}`;
  g.fillText(name, at[0], at[1]);
  g.globalAlpha = 1;
  dust(g, g.canvas.width, g.canvas.height, ink, 5000, 11);
}

/** Where the plan puts "You are here" in a room, in centimetres from the middle of the stage. */
export function hereSpot(room: PlanRoom, origin: [number, number]): [number, number] {
  const h = labels[room].here;
  return [(h[0] - origin[0]) * PLAN_CM, (h[1] - origin[1]) * PLAN_CM];
}

/** Chalk dust on the floor where a block of chalk has been set down and hands have been clapped: white, on nothing. */
export function drawChalkDust(g: CanvasRenderingContext2D, s: number) {
  const rnd = seeded(41);
  g.clearRect(0, 0, s, s);
  for (let i = 0; i < 26; i += 1) {
    const a = rnd() * Math.PI * 2;
    const d = rnd() ** 1.6 * s * 0.3;
    const x = s / 2 + Math.cos(a) * d;
    const y = s / 2 + Math.sin(a) * d * 0.8;
    const r = s * (0.05 + rnd() * 0.12);
    const blot = g.createRadialGradient(x, y, 0, x, y, r);
    blot.addColorStop(0, `rgba(255,255,255,${0.1 + rnd() * 0.12})`);
    blot.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = blot;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.fillStyle = "#fff";
  for (let i = 0; i < 1500; i += 1) {
    const a = rnd() * Math.PI * 2;
    const d = rnd() ** 1.3 * s * 0.46;
    g.globalAlpha = (0.15 + rnd() * 0.5) * (1 - d / (s * 0.48));
    g.fillRect(s / 2 + Math.cos(a) * d, s / 2 + Math.sin(a) * d * 0.85, 1 + rnd() * 1.6, 1 + rnd() * 1.6);
  }
  g.globalAlpha = 1;
}

/** A flame's colours from its foot to its tip: the pilot's blue below, the flame above, and nothing at the very tip. */
export function drawFlame(g: CanvasRenderingContext2D, h: number, pilot: string, flame: string, tip: string) {
  const ramp = g.createLinearGradient(0, h, 0, 0);
  ramp.addColorStop(0, pilot);
  ramp.addColorStop(0.28, pilot);
  ramp.addColorStop(0.5, flame);
  ramp.addColorStop(0.8, tip);
  g.clearRect(0, 0, g.canvas.width, h);
  g.fillStyle = ramp;
  g.fillRect(0, 0, g.canvas.width, h);
  /* The tip thins to nothing. */
  const thin = g.createLinearGradient(0, h * 0.34, 0, 0);
  thin.addColorStop(0, "rgba(0,0,0,0)");
  thin.addColorStop(1, "rgba(0,0,0,1)");
  g.globalCompositeOperation = "destination-out";
  g.fillStyle = thin;
  g.fillRect(0, 0, g.canvas.width, h * 0.34);
  g.globalCompositeOperation = "source-over";
}
