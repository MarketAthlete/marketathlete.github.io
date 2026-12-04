/*
 * The desk, made in code at full size, in centimetres: a sit-stand frame on
 * casters, an iron top, three screens on one arm, a microphone on a boom, a
 * camera on the middle screen with the small light that says "live", a key
 * light on a pole, a button pad, a keyboard and a mouse on a felt mat,
 * headphones on a hook, an enamel mug, a notebook and a pencil, a clock on
 * the wall, and a chair, pulled out.
 *
 * It is not a picture of Erkan's own desk. It is a desk of the kind a trader
 * who streams works at, drawn for this house, and it stands where the plan
 * puts the desk: the room's lines are drawn on the floor around it.
 *
 * Nothing here has a name or a mark on it. The screens are drawn in chalk
 * and show no market.
 */
import { BufferGeometry, CircleGeometry, PlaneGeometry } from "three";
import { Bench, ball, box, panel, ring, rod, seeded, slab, tube, turned, type XYZ } from "./kit";

/** Where things are, so the stage can light them and the camera can find them. */
export const DESK = {
  top: 74,
  width: 160,
  depth: 70,
  wall: -90,
  /** The middle screen: its foot, its height, and the plane of its glass. */
  screenFoot: 86,
  screenH: 36.4,
  screenZ: -18.5,
  /** The small light on the camera: the flame at the desk. */
  tally: [3.7, 125.1, -17.2] as XYZ,
  /** The screen's power light: the pilot. */
  pilot: [27.6, 86.8, -18.45] as XYZ,
  /** The key light's face, and where it points. */
  keyLight: [86, 156, -26] as XYZ,
  keyAim: [0, 105, 70] as XYZ,
  /** The clock on the wall. */
  clock: [0, 196, -88.5] as XYZ,
  clockR: 15,
  /** The chair, pulled out. */
  chair: [34, 0, 82] as XYZ,
  chairTurn: -152,
};

/** Degrees. */
const deg = (r: number) => (r * 180) / Math.PI;

/** How to turn an upright rod so that it runs from `a` to `b`: where it starts, its turn, and its length. */
function aim(a: XYZ, b: XYZ) {
  const d: XYZ = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l = Math.hypot(d[0], d[1], d[2]);
  const pitch = Math.acos(Math.max(-1, Math.min(1, d[1] / l)));
  const yaw = Math.atan2(d[0], d[2]);
  return { at: a, turn: [deg(pitch), deg(yaw), 0] as XYZ, length: l };
}

function strut(b: Bench, m: string, a: XYZ, c: XYZ, r: number, sides = 12) {
  const { at, turn, length } = aim(a, c);
  b.add(m, rod(r, length, sides), { at, turn });
}

/** A point turned about the upright by `deg`, then moved. */
function turnAbout(p: XYZ, degY: number, by: XYZ): XYZ {
  const a = (degY * Math.PI) / 180;
  return [p[0] * Math.cos(a) + p[2] * Math.sin(a) + by[0], p[1] + by[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a) + by[2]];
}

export interface Screen {
  geometry: BufferGeometry;
  /** Which of the three drawings it shows. */
  kind: "candles" | "session" | "ladder";
}

export interface DeskBuild {
  welded: Map<string, BufferGeometry>;
  screens: Screen[];
  /** The button pad's keys and the desk's small height display: faint light of their own. */
  lit: BufferGeometry;
  /** The key light's face. */
  face: BufferGeometry;
  /** The clock's face, for its own drawing. */
  dial: BufferGeometry;
  /** Where a soft shade lies on the floor or the desk: x, y, z, width, depth, strength. */
  shades: [number, number, number, number, number, number][];
}

export function buildDesk(): DeskBuild {
  const b = new Bench();
  const T = DESK.top;
  const shades: DeskBuild["shades"] = [];

  /* ---------- the frame: two legs on casters, a crossbar, a tray for the cables ---------- */
  for (const sx of [-1, 1]) {
    const x = sx * 61;
    /* The foot runs front to back and stands on two casters. */
    b.add("frame", slab(7, 66, 4.2, 2.4, 0.9), { at: [x, 7, -1] });
    for (const z of [-29, 27]) {
      b.add("rubber", rod(2.6, 2.2, 22), { at: [x - 1.1, 2.6, z], turn: [0, 0, -90] });
      b.add("frame", box(3.6, 3.4, 1.2), { at: [x, 4.2, z] });
      b.add("chrome", rod(0.45, 2.2, 10), { at: [x - 1.15, 2.6, z], turn: [0, 0, -90] });
      shades.push([x, 0.05, z, 16, 16, 0.85]);
    }
    shades.push([x, 0.05, -1, 26, 86, 0.6]);
    /* Two columns, one sliding inside the other. */
    b.add("frame", slab(9, 7, 40, 0.9, 0.35), { at: [x, 11, -1] });
    b.add("frame", slab(7.6, 5.8, 21, 0.8, 0.3), { at: [x, 48, -1] });
    b.add("rubber", slab(9.4, 7.4, 0.8, 1, 0.2), { at: [x, 50.5, -1] });
    /* The bracket under the top. */
    b.add("frame", slab(5.5, 62, 3.2, 0.8, 0.4), { at: [x, T - 2.6 - 3.2, -1] });
  }
  b.add("frame", slab(112, 3.6, 4.2, 0.6, 0.4), { at: [0, T - 2.6 - 4.6, -6] });
  /* The cable tray, along the back, with a power strip and a few cables lying in it. */
  b.add("frame", box(108, 0.5, 11), { at: [0, T - 15, -26.5] });
  b.add("frame", box(108, 9, 0.5), { at: [0, T - 15, -32] });
  b.add("frame", box(108, 3.8, 0.5), { at: [0, T - 15, -21] });
  b.add("plastic", slab(34, 5, 3.4, 0.8, 0.5), { at: [-14, T - 14.5, -27] });
  for (let i = 0; i < 4; i += 1) {
    const x = -26 + i * 8;
    b.add("rubber", tube([[x, T - 11.2, -24.6], [x + 6, T - 12.5, -24], [x + 20, T - 13.5, -27 - i], [x + 34 + i * 6, T - 13.8, -29]], 0.32, 24, 6));
  }
  /* What runs from the tray down to the wall: one tidy bundle. */
  b.add("rubber", tube([[-50, T - 14.6, -30], [-56, T - 30, -36], [-60, 14, -44], [-63, 0.6, -60], [-66, 0.6, -86]], 0.9, 40, 8));

  /* The height control, under the front edge: two small keys and a small lit display. */
  b.add("plastic", slab(13, 5, 1.8, 0.8, 0.4), { at: [55, T - 2.6 - 1.8, 31] });
  for (const dx of [-3.6, -0.8]) b.add("key", slab(2, 1.6, 0.5, 0.35, 0.15), { at: [55 + dx, T - 2.6 - 2.3, 32.4] }, [1.5, 1.5, 1.5]);
  const lit = new Bench();
  lit.add("lit", box(3.2, 1.1, 0.2), { at: [58.6, T - 2.6 - 1.45, 33.42] });

  /* ---------- the top: an iron plate, its edge softened, and a felt mat on it ---------- */
  b.add("top", slab(DESK.width, DESK.depth, 2.6, 2.5, 0.7), { at: [0, T - 2.6, 0] });
  b.add("felt", slab(118, 44, 0.32, 2.2, 0.12), { at: [-4, T, 12] });
  const onMat = T + 0.32;

  /* ---------- three screens on one arm ---------- */
  const W = 61.4;
  const H = DESK.screenH;
  const D = 1.5;
  const screens: Screen[] = [];
  const poleZ = -29;
  /* The arm's clamp on the back edge, and its pole. */
  b.add("frame", slab(7, 9, 3, 1, 0.4), { at: [0, T, poleZ] });
  b.add("frame", box(6, 7, 1.2), { at: [0, T - 7, -35.3] });
  b.add("chrome", rod(1.9, 58, 24), { at: [0, T + 3, poleZ] });
  b.add("frame", rod(2.6, 1.6, 24), { at: [0, T + 61, poleZ] });
  b.add("frame", rod(2.4, 3.5, 24), { at: [0, T + 28, poleZ] });
  shades.push([0, T + 0.4, poleZ, 18, 14, 0.7]);
  const vesaY = DESK.screenFoot + H / 2;
  for (const s of [-1, 0, 1]) {
    const th = -s * 28;
    /* The inner edge of a side screen meets the edge of the middle one. */
    const back = DESK.screenZ - D;
    const inner: XYZ = [s * (W / 2 + 0.6), 0, back];
    const c: XYZ = s === 0 ? [0, 0, back] : turnAbout([s * (W / 2), 0, 0], th, inner);
    const pose = { at: [c[0], DESK.screenFoot, c[2]] as XYZ, turn: [0, th, 0] as XYZ };
    b.add("plastic", panel(W, H, D, 0.9, 0.35), pose);
    /* The housing on the back, and the plate the arm holds. */
    const bulge = turnAbout([0, 0, -2.4], th, [c[0], 0, c[2]]);
    b.add("plastic", panel(40, 25, 2.6, 4, 0.9), { at: [bulge[0], DESK.screenFoot + 5.5, bulge[2]], turn: [0, th, 0] });
    const plate = turnAbout([0, 0, -4.2], th, [c[0], 0, c[2]]);
    b.add("frame", panel(10, 10, 1.6, 0.6, 0.3), { at: [plate[0], vesaY - 5, plate[2]], turn: [0, th, 0] });
    /* The arm from the pole to the plate: two links and an elbow. */
    const joint: XYZ = [plate[0], vesaY, plate[2] - 0.5];
    if (s !== 0) {
      const elbow: XYZ = [s * 24, vesaY, poleZ - 2];
      strut(b, "frame", [0, vesaY, poleZ], elbow, 1.4);
      strut(b, "frame", elbow, joint, 1.25);
      b.add("chrome", rod(2, 3.2, 18), { at: [elbow[0], vesaY - 1.6, elbow[2]] });
      b.add("frame", rod(2.8, 4, 24), { at: [0, vesaY - 2, poleZ] });
      /* The screen's cable, down the pole into the tray. */
      b.add("rubber", tube([[joint[0], vesaY - 3, joint[2] - 0.6], [s * 16, vesaY - 10, poleZ - 3], [s * 2.6, vesaY - 18, poleZ - 2.6], [s * 2.6, T + 6, poleZ - 2.4], [s * 6, T - 3, poleZ + 2], [s * 10, T - 11, -26]], 0.3, 48, 6));
    } else {
      strut(b, "frame", [0, vesaY, poleZ], joint, 1.4);
    }
    /* The glass: drawn on by the stage. A thicker bezel at the foot. */
    const glass = new PlaneGeometry(W - 1.6, H - 2.6);
    glass.translate(0, H / 2 + 0.5, D + 0.02);
    glass.rotateY((th * Math.PI) / 180);
    glass.translate(c[0], DESK.screenFoot, c[2]);
    screens.push({ geometry: glass, kind: s === -1 ? "candles" : s === 0 ? "session" : "ladder" });
  }
  /* The power light on the middle screen's foot is the pilot: it is drawn by the stage. */

  /* ---------- the camera on the middle screen, its light, its clip ---------- */
  {
    const y = DESK.screenFoot + H;
    const z = DESK.screenZ - 1.6;
    b.add("plastic", panel(9.4, 3.3, 3.6, 1.4, 0.6), { at: [0, y + 0.1, z] });
    b.add("chrome", rod(1.25, 0.7, 28), { at: [0, y + 1.75, z + 3.5], turn: [90, 0, 0] });
    b.add("glass", rod(0.95, 0.2, 28), { at: [0, y + 1.75, z + 4.2], turn: [90, 0, 0] });
    b.add("plastic", box(3, 0.6, 5.4), { at: [0, y - 0.3, z + 1.2] });
    b.add("plastic", box(3, 4.2, 0.6), { at: [0, y - 4.2, z - 1.6] });
  }

  /* ---------- the microphone, on a boom arm clamped to the back left ---------- */
  {
    const clamp: XYZ = [-76, T, -30];
    b.add("frame", slab(5, 7, 3.2, 0.8, 0.4), { at: clamp });
    b.add("frame", box(4.6, 9, 1.2), { at: [clamp[0], T - 9, -33.9] });
    b.add("frame", rod(1.8, 6, 18), { at: [clamp[0], T + 3.2, clamp[2]] });
    const base: XYZ = [clamp[0], T + 9, clamp[2]];
    const elbow: XYZ = [-72, T + 48, -6];
    const end: XYZ = [-47, T + 33, 19];
    /* Each link is two thin rods side by side, with a spring along it. */
    for (const [a, c] of [[base, elbow], [elbow, end]] as [XYZ, XYZ][]) {
      const dx = c[0] - a[0];
      const dz = c[2] - a[2];
      const l = Math.hypot(dx, dz) || 1;
      const side: XYZ = [(-dz / l) * 1.2, 0, (dx / l) * 1.2];
      for (const k of [-1, 1]) strut(b, "frame", [a[0] + side[0] * k, a[1], a[2] + side[2] * k], [c[0] + side[0] * k, c[1], c[2] + side[2] * k], 0.5, 8);
      const mid: XYZ = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + 1.6, (a[2] + c[2]) / 2];
      strut(b, "chrome", [a[0] * 0.75 + mid[0] * 0.25, a[1] * 0.75 + mid[1] * 0.25, a[2] * 0.75 + mid[2] * 0.25], [mid[0], mid[1], mid[2]], 0.42, 8);
    }
    for (const j of [base, elbow]) b.add("frame", rod(1.8, 4, 18), { at: [j[0] - 2, j[1], j[2]], turn: [0, 0, -90] });
    /* The microphone: an end-address body, its grille, and the yoke it hangs in. */
    const mouth: XYZ = [0, 112, 74];
    const m = aim(end, mouth);
    const body = turned([[0, -9], [2.3, -9], [3, -8.2], [3.1, -6], [3.1, 4.4], [3.25, 5], [3.25, 9.2], [2.6, 10.6], [1.2, 11.2], [0, 11.3]], 36);
    const dir: XYZ = [(mouth[0] - end[0]) / m.length, (mouth[1] - end[1]) / m.length, (mouth[2] - end[2]) / m.length];
    const at: XYZ = [end[0] + dir[0] * 4, end[1] - 3.4 + dir[1] * 4, end[2] + dir[2] * 4];
    b.add("plastic", body, { at, turn: m.turn });
    const grille = turned([[3.3, 4.9], [3.3, 9.1], [2.66, 10.5], [1.25, 11.1], [0, 11.2]], 36);
    b.add("grille", grille, { at, turn: m.turn });
    b.add("chrome", ring(3.4, 0.26, Math.PI * 2, 36), { at: [at[0] + dir[0] * 4.8, at[1] + dir[1] * 4.8, at[2] + dir[2] * 4.8], turn: [m.turn[0] + 90, m.turn[1], 0] });
    b.add("frame", ring(4.6, 0.55, Math.PI, 24), { at, turn: [0, m.turn[1] + 90, 180] });
    strut(b, "frame", end, [at[0], at[1] + 4.6, at[2]], 0.6);
    /* Its cable runs along the arm and down into the tray. */
    b.add("rubber", tube([[at[0] - dir[0] * 9, at[1] - dir[1] * 9, at[2] - dir[2] * 9], [end[0] - 2, end[1] - 4, end[2] - 2], [(elbow[0] + end[0]) / 2 - 2.5, (elbow[1] + end[1]) / 2 - 2, (elbow[2] + end[2]) / 2], [elbow[0] - 2.5, elbow[1] - 3, elbow[2]], [base[0] - 2.4, base[1] + 6, base[2] + 1], [base[0] + 2, T + 1.2, -24], [-48, T - 1, -24], [-46, T - 11, -25]], 0.3, 80, 6));
  }

  /* ---------- the key light, on a pole at the back right ---------- */
  {
    const [kx, ky, kz] = DESK.keyLight;
    b.add("frame", slab(5, 7, 3.2, 0.8, 0.4), { at: [kx - 6, T, -30] });
    b.add("frame", box(4.6, 9, 1.2), { at: [kx - 6, T - 9, -33.9] });
    b.add("chrome", rod(1.1, ky - T - 6, 16), { at: [kx - 6, T + 3, -30] });
    b.add("frame", ball(1.6, 16, 12), { at: [kx - 6, ky - 3, -30] });
    const k = aim(DESK.keyLight, DESK.keyAim);
    const yaw = k.turn[1];
    const tilt = -(90 - k.turn[0]);
    b.add("plastic", panel(27, 18, 3, 1.2, 0.5), { at: [kx, ky - 9, kz], turn: [tilt, yaw, 0] });
    strut(b, "frame", [kx - 6, ky - 3, -30], [kx, ky - 1, kz], 0.7);
  }
  const keyFace = new PlaneGeometry(25.2, 16.2);
  {
    const [kx, ky, kz] = DESK.keyLight;
    const k = aim(DESK.keyLight, DESK.keyAim);
    keyFace.translate(0, 9, 3.04);
    keyFace.rotateX((-(90 - k.turn[0]) * Math.PI) / 180);
    keyFace.rotateY((k.turn[1] * Math.PI) / 180);
    keyFace.translate(kx, ky - 9, kz);
  }

  /* ---------- the keyboard: a case and its keys, row by row ---------- */
  {
    const kx = -7;
    const kz = 17;
    const u = 1.9;
    b.add("plastic", slab(36.4, 13.6, 2.3, 1, 0.5), { at: [kx, onMat, kz], turn: [-3, 0, 0] });
    /* Rows from the back: [width in keys, is it a modifier] ... a gap is a negative width. */
    const rows: [number, boolean][][] = [
      [[1, true], [-1, false], ...q(4, 1), [-0.5, false], ...q(4, 1), [-0.5, false], ...q(4, 1), [-0.5, false], ...q(3, 1, true)],
      [...q(13, 1), [2, true], [-0.5, false], ...q(3, 1, true)],
      [[1.5, true], ...q(12, 1), [1.5, true], [-0.5, false], ...q(3, 1, true)],
      [[1.75, true], ...q(11, 1), [2.25, true]],
      [[2.25, true], ...q(10, 1), [2.75, true], [-1.5, false], [1, true]],
      [[1.25, true], [1.25, true], [1.25, true], [6.25, false], [1.25, true], [1.25, true], [1.25, true], [1.25, true], [-0.5, false], ...q(3, 1, true)],
    ];
    function q(n: number, w: number, mod = false): [number, boolean][] {
      return Array.from({ length: n }, () => [w, mod] as [number, boolean]);
    }
    rows.forEach((row, r) => {
      let x = kx - 17.5;
      const z = kz - 5.3 + r * u + (r > 0 ? 0.35 : 0);
      for (const [w, mod] of row) {
        if (w < 0) {
          x += -w * u;
          continue;
        }
        const cx = x + (w * u) / 2;
        const lift = onMat + 1.6 - (z - kz) * Math.tan((3 * Math.PI) / 180);
        b.add("key", slab(w * u - 0.24, u - 0.24, 1.05, 0.32, 0.26), { at: [cx, lift, z + u / 2], turn: [-3 + (r - 2.5) * 1.2, 0, 0] }, mod ? [1.9, 1.85, 1.8] : [1, 1, 1]);
        x += w * u;
      }
    });
    shades.push([kx, onMat + 0.02, kz, 40, 17, 0.55]);
    /* Its cable, to the back. */
    b.add("rubber", tube([[kx + 10, onMat + 1, kz - 7], [kx + 13, onMat + 0.4, kz - 14], [kx + 9, onMat + 0.4, -12], [kx + 4, T + 0.4, -30], [kx + 2, T - 6, -34], [kx, T - 11, -27]], 0.25, 48, 6));
  }

  /* ---------- the mouse ---------- */
  b.add("plastic", ball(1, 28, 18), { at: [27, onMat + 1.05, 19], size: [3.2, 2.05, 5.9], turn: [0, -6, 0] });
  b.add("key", slab(0.5, 1.6, 0.6, 0.25, 0.2), { at: [27.2, onMat + 2.45, 16.6], turn: [0, -6, 0] }, [1.9, 1.9, 1.9]);
  shades.push([27, onMat + 0.02, 19, 9, 13, 0.7]);

  /* ---------- the button pad, its keys lit faintly ---------- */
  {
    const px = -40;
    const pz = 15;
    b.add("plastic", slab(11.8, 8.6, 2.2, 1, 0.5), { at: [px, onMat, pz], turn: [-9, 4, 0] });
    for (let r = 0; r < 3; r += 1) for (let c = 0; c < 5; c += 1) {
      lit.add("lit", slab(1.6, 1.6, 0.45, 0.25, 0.12), { at: [px - 4.4 + c * 2.2 + (pz - 2.2 + r * 2.2 - pz) * 0.07, onMat + 2.05 - (r - 1) * 0.35, pz - 2.2 + r * 2.2], turn: [-9, 4, 0] });
    }
    shades.push([px, onMat + 0.02, pz, 15, 12, 0.6]);
  }

  /* ---------- the enamel mug, its iron rim, and what is in it ---------- */
  {
    const [mx, mz] = [44, -6];
    b.add("enamel", turned([[0, 0.05], [3.6, 0], [4.05, 0.35], [4.15, 1.2], [4.15, 9.05], [4.02, 9.3], [3.84, 9.1], [3.84, 1.05], [0, 1.05]], 40), { at: [mx, T, mz] });
    b.add("rim", ring(4.0, 0.2, Math.PI * 2, 40), { at: [mx, T + 9.25, mz], turn: [90, 0, 0] });
    b.add("enamel", ring(2.55, 0.48, Math.PI * 1.15, 20), { at: [mx + 5.3, T + 5.1, mz], turn: [0, 0, -103] });
    const coffee = new CircleGeometry(3.84, 40);
    coffee.rotateX(-Math.PI / 2);
    b.add("coffee", coffee, { at: [mx, T + 7.6, mz] });
    shades.push([mx, T + 0.02, mz, 13, 13, 0.75]);
  }

  /* ---------- a notebook, shut, with a pencil on it ---------- */
  {
    const [nx, nz] = [-63, 15];
    b.add("cover", slab(14.8, 21, 0.4, 0.6, 0.18), { at: [nx, T, nz], turn: [0, 9, 0] });
    b.add("paper", slab(14.2, 20.4, 1.1, 0.4, 0.1), { at: [nx + 0.1, T + 0.32, nz], turn: [0, 9, 0] });
    b.add("cover", slab(14.8, 21, 0.4, 0.6, 0.18), { at: [nx, T + 1.4, nz], turn: [0, 9, 0] });
    b.add("rubber", box(0.5, 1.95, 21.3), { at: [nx + 5.3, T - 0.02, nz - 0.85], turn: [0, 9, 0] });
    const pencil = rod(0.37, 15.5, 6);
    b.add("paper", pencil, { at: [nx - 3.6, T + 2.2, nz + 6.5], turn: [90, 158, 0] });
    b.add("wood", rod(0.37, 1.8, 6, 0.08), { at: [nx - 3.6 + 15.5 * Math.sin((158 * Math.PI) / 180), T + 2.2, nz + 6.5 + 15.5 * Math.cos((158 * Math.PI) / 180)], turn: [90, 158, 0] });
    shades.push([nx, T + 0.02, nz, 20, 25, 0.7]);
  }

  /* ---------- headphones, hung on a hook at the left end ---------- */
  {
    const hx = -82.5;
    const hz = 12;
    b.add("frame", box(5.2, 1.2, 2.4), { at: [hx + 1.6, T - 3.8, hz] });
    b.add("frame", box(1.2, 3, 2.4), { at: [hx - 0.4, T - 3.8, hz] });
    const top = T - 4.6;
    b.add("plastic", ring(8.6, 0.85, Math.PI, 28), { at: [hx - 0.6, top - 8.6, hz], turn: [0, 90, 0] });
    b.add("felt", ring(8.0, 0.75, Math.PI * 0.55, 16), { at: [hx - 0.6, top - 8.6, hz], turn: [0, 90, 81] });
    for (const s of [-1, 1]) {
      b.add("plastic", rod(4.3, 3.2, 28), { at: [hx - 0.6, top - 17.2, hz + s * 8.6 - (s > 0 ? 3.2 : 0)], turn: [90, 0, 0] });
      b.add("felt", ring(3.4, 1.1, Math.PI * 2, 28), { at: [hx - 0.6, top - 17.2, hz + s * 7.2], turn: [0, 0, 0] });
      b.add("chrome", box(0.6, 6, 0.6), { at: [hx - 0.6, top - 15.5, hz + s * 8.9] });
    }
  }

  /* ---------- the clock on the wall: its body and rim; the face and hands are the stage's ---------- */
  {
    const [cx, cy, cz] = DESK.clock;
    b.add("frame", rod(DESK.clockR + 0.6, 3.4, 48), { at: [cx, cy, cz - 1.6], turn: [90, 0, 0] });
    b.add("rim", ring(DESK.clockR + 0.4, 0.7, Math.PI * 2, 48), { at: [cx, cy, cz + 1.9] });
  }
  const dial = new CircleGeometry(DESK.clockR - 0.2, 64);
  dial.translate(DESK.clock[0], DESK.clock[1], DESK.clock[2] + 1.85);

  /* ---------- the chair, pulled out and turned, as if someone has just stood up ---------- */
  buildChair(b, shades);

  /* ---------- the shade of the whole desk on the floor ---------- */
  shades.push([0, 0.04, 0, 190, 104, 0.5]);

  const litGeo = lit.weld().get("lit") as BufferGeometry;
  return { welded: b.weld(), screens, lit: litGeo, face: keyFace, dial, shades };
}

function buildChair(b: Bench, shades: DeskBuild["shades"]) {
  const [cx, , cz] = DESK.chair;
  const yaw = DESK.chairTurn;
  /* Everything is built facing the front (+z) about the chair's own centre, then turned and moved. */
  const put = (m: string, g: BufferGeometry, p: XYZ, turn: XYZ = [0, 0, 0], tint?: XYZ) => {
    const w = turnAbout(p, yaw, [cx, 0, cz]);
    b.add(m, g, { at: w, turn: [turn[0], turn[1] + yaw, turn[2]] }, tint);
  };
  const rnd = seeded(7);
  /* Five legs from a hub, each with a caster. */
  put("frame", rod(4, 4.4, 24), [0, 7, 0]);
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * 360 + 18 + rnd() * 2;
    const r = (a * Math.PI) / 180;
    put("frame", slab(3.4, 29, 2.6, 1, 0.8), [Math.sin(r) * 15, 6.6, Math.cos(r) * 15], [0, a, 0]);
    const end: XYZ = [Math.sin(r) * 29, 0, Math.cos(r) * 29];
    put("rubber", rod(2.3, 2.6, 18), [end[0] - 1.3 * Math.cos(r), 2.4, end[2] + 1.3 * Math.sin(r)], [0, a + 90, 90]);
    put("frame", box(2.6, 3.4, 3), [end[0], 3.6, end[2]], [0, a, 0]);
    shades.push([...turnAbout([end[0], 0.05, end[2]], yaw, [cx, 0, cz]), 9, 9, 0.8] as [number, number, number, number, number, number]);
  }
  shades.push([cx, 0.04, cz, 70, 70, 0.55]);
  /* The lift, its sleeve, and the works under the seat. */
  put("chrome", rod(1.5, 26, 20), [0, 10, 0]);
  put("plastic", rod(2.7, 13, 24, 2.3), [0, 9.5, 0]);
  put("frame", slab(17, 17, 4, 1.5, 0.6), [0, 36, 0]);
  /* The seat. */
  put("fabric", slab(50, 48, 7.5, 8, 2.6), [0, 40, 1]);
  /* The back: a spine from the seat, then a tall mesh back, leaning a little. */
  put("frame", slab(6, 3, 22, 1, 0.6), [0, 38, -24], [-8, 0, 0]);
  put("mesh", panel(46, 54, 3.2, 11, 1.2), [0, 54, -26.5], [-11, 0, 0]);
  put("frame", panel(48, 4.5, 3.6, 2, 0.8), [0, 53, -27.2], [-11, 0, 0]);
  put("frame", panel(34, 7, 2.2, 3, 0.8), [0, 64, -27], [-11, 0, 0]);
  /* The arms. */
  for (const s of [-1, 1]) {
    put("frame", slab(3.2, 6, 20, 1, 0.6), [s * 26.5, 40, -4]);
    put("frame", slab(4, 4, 6, 1, 0.6), [s * 24, 40, -4]);
    put("fabric", slab(7.5, 25, 2.6, 2.2, 1), [s * 26.5, 60, -2], [0, 0, 0], [0.8, 0.8, 0.8]);
  }
}
