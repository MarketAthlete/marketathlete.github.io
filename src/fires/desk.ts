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
import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PointLight,
  SpotLight,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
} from "three";
import { drawDial, drawScreen } from "./drawings";
import { Bench, ball, box, drawingBoard, panel, ring, rod, seeded, slab, tube, turned, type XYZ } from "./kit";
import type { Ctx, Extras, Fire, Paint, Shade, View } from "./stage";

/** Where things are, so the stage can light them and the camera can find them. */
export const DESK = {
  top: 74,
  width: 160,
  depth: 70,
  /** The middle screen: its foot, its height, and the plane of its glass. */
  screenFoot: 86,
  screenH: 36.4,
  screenZ: -18.5,
  /** The small light on the camera: the flame at the desk. */
  tally: [3.6, 124.9, -16.35] as XYZ,
  /** The screen's power light: the pilot. */
  pilot: [27.6, 86.9, -18.42] as XYZ,
  /** The key light's face, and where it points. */
  keyLight: [-86, 156, -26] as XYZ,
  keyAim: [-4, 108, 74] as XYZ,
  /** The clock on the wall. */
  clock: [0, 182, -88.3] as XYZ,
  clockR: 15,
  /** The sign on the wall, under the clock and over the screens: its middle, and how wide and tall it is. */
  sign: [0, 144.5, -88.6] as XYZ,
  signSize: 38,
  /** The chair, pulled out and turned. */
  chair: [2, 0, 97] as XYZ,
  chairTurn: -150,
};

/** The places the desk's camera rests, in the order of the words beside it. */
const deskViews: View[] = [
  /* The desk, from the front left, a little above: the whole of it. */
  { eye: [-233, 200, 349], look: [8, 84, 14], fov: 30 },
  /* The three screens. */
  { eye: [-8, 121, 100], look: [2, 105, -16], fov: 40 },
  /* On air: the microphone near, the camera and its light beyond. */
  { eye: [122, 127, 102], look: [18, 113, -8], fov: 30 },
  /* The clock on the wall, over the screens. */
  { eye: [44, 142, 112], look: [0, 160, -88], fov: 30 },
  /* From straight above: the plan again. */
  { eye: [0, 640, 54], look: [0, 0, 44], fov: 36 },
];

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

interface Screen {
  geometry: BufferGeometry;
  /** Which of the three drawings it shows. */
  kind: "candles" | "session" | "ladder";
}

interface DeskBuild {
  welded: Map<string, BufferGeometry>;
  screens: Screen[];
  /** The button pad's keys and the desk's small height display: faint light of their own. */
  lit: BufferGeometry;
  /** The key light's face. */
  face: BufferGeometry;
  /** The clock's face, for its own drawing. */
  dial: BufferGeometry;
  shades: Shade[];
}

function buildDesk(): DeskBuild {
  const b = new Bench();
  const T = DESK.top;
  const shades: Shade[] = [];

  /* ---------- the frame: two legs on casters, a crossbar, a tray for the cables ---------- */
  for (const sx of [-1, 1]) {
    const x = sx * 61;
    /* The foot runs front to back and stands on two casters. */
    b.add("frame", slab(7, 66, 4.2, 2.4, 0.9), { at: [x, 7, -1] });
    for (const z of [-29, 27]) {
      b.add("rubber", rod(2.6, 2.2, 22), { at: [x - 1.1, 2.6, z], turn: [0, 0, -90] });
      b.add("frame", box(3.6, 3.4, 1.2), { at: [x, 4.2, z] });
      b.add("chrome", rod(0.45, 2.3, 10), { at: [x - 1.15, 2.6, z], turn: [0, 0, -90] });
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
  b.add("rubber", tube([[-50, T - 14.6, -30], [-56, T - 30, -36], [-60, 14, -44], [-63, 0.9, -60], [-66, 0.9, -86]], 0.9, 40, 8));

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
  b.add("chrome", rod(1.9, 45, 24), { at: [0, T + 3, poleZ] });
  b.add("frame", rod(2.6, 1.6, 24), { at: [0, T + 48, poleZ] });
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
      b.add("rubber", tube([[joint[0], vesaY - 3, joint[2] - 0.6], [s * 16, vesaY - 10, poleZ - 3], [s * 2.6, vesaY - 18, poleZ - 2.6], [s * 2.6, T + 6, poleZ - 2.4], [s * 6, T - 3, poleZ - 4.5], [s * 10, T - 11, -27]], 0.3, 48, 6));
    } else {
      strut(b, "frame", [0, vesaY, poleZ], joint, 1.4);
    }
    /* The glass: drawn on by the stage. A thicker bezel at the foot. */
    const glass = new PlaneGeometry(W - 1.6, H - 2.6);
    glass.translate(0, H / 2 + 0.5, D + 0.03);
    glass.rotateY((th * Math.PI) / 180);
    glass.translate(c[0], DESK.screenFoot, c[2]);
    screens.push({ geometry: glass, kind: s === -1 ? "candles" : s === 0 ? "session" : "ladder" });
  }

  /* ---------- the camera on the middle screen, its lens, its clip ---------- */
  {
    const y = DESK.screenFoot + H;
    const z = DESK.screenZ - 1.6;
    b.add("plastic", panel(9.4, 3.3, 3.6, 1.4, 0.6), { at: [0, y + 0.1, z] });
    b.add("chrome", rod(1.25, 0.7, 28), { at: [0, y + 1.75, z + 3.5], turn: [90, 0, 0] });
    b.add("glass", rod(0.95, 0.2, 28), { at: [0, y + 1.75, z + 4.2], turn: [90, 0, 0] });
    b.add("plastic", box(3, 0.6, 5.4), { at: [0, y - 0.3, z + 1.2] });
    b.add("plastic", box(3, 4.2, 0.6), { at: [0, y - 4.2, z - 1.6] });
  }

  /* ---------- the microphone, on a boom arm clamped to the back right: it rises over the right screen ---------- */
  {
    const clamp: XYZ = [76, T, -30];
    b.add("frame", slab(5, 7, 3.2, 0.8, 0.4), { at: clamp });
    b.add("frame", box(4.6, 9, 1.2), { at: [clamp[0], T - 9, -33.9] });
    b.add("frame", rod(1.8, 6, 18), { at: [clamp[0], T + 3.2, clamp[2]] });
    const base: XYZ = [clamp[0], T + 9, clamp[2]];
    const elbow: XYZ = [74, T + 64, -10];
    const end: XYZ = [45, T + 37, 23];
    /* Each link is two thin rods side by side, with a spring along it. */
    for (const [a, c] of [[base, elbow], [elbow, end]] as [XYZ, XYZ][]) {
      const dx = c[0] - a[0];
      const dz = c[2] - a[2];
      const l = Math.hypot(dx, dz) || 1;
      const side: XYZ = [(-dz / l) * 1.2, 0, (dx / l) * 1.2];
      for (const k of [-1, 1]) strut(b, "frame", [a[0] + side[0] * k, a[1], a[2] + side[2] * k], [c[0] + side[0] * k, c[1], c[2] + side[2] * k], 0.5, 8);
      const q = (f: number): XYZ => [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f + 1.3, a[2] + (c[2] - a[2]) * f];
      strut(b, "chrome", q(0.18), q(0.52), 0.42, 8);
    }
    for (const j of [base, elbow, end]) b.add("frame", rod(1.8, 4.4, 18), { at: [j[0] - 2.2, j[1], j[2]], turn: [0, 0, -90] });
    /* The microphone: an end-address body, its grille, and the yoke it hangs in. */
    const mouth: XYZ = [-2, 113, 78];
    const m = aim(end, mouth);
    const dir: XYZ = [(mouth[0] - end[0]) / m.length, (mouth[1] - end[1]) / m.length, (mouth[2] - end[2]) / m.length];
    const at: XYZ = [end[0] + dir[0] * 5, end[1] - 5.4 + dir[1] * 5, end[2] + dir[2] * 5];
    b.add("plastic", turned([[0, -9], [2.3, -9], [3, -8.2], [3.1, -6], [3.1, 4.4], [3.25, 5], [3.25, 9.2], [2.6, 10.6], [1.2, 11.2], [0, 11.3]], 36), { at, turn: m.turn });
    b.add("grille", turned([[3.3, 4.9], [3.3, 9.1], [2.66, 10.5], [1.25, 11.1], [0, 11.2]], 36), { at, turn: m.turn });
    b.add("chrome", ring(3.4, 0.26, Math.PI * 2, 36), { at: [at[0] + dir[0] * 4.8, at[1] + dir[1] * 4.8, at[2] + dir[2] * 4.8], turn: [m.turn[0] + 90, m.turn[1], 0] });
    /* It hangs from the arm's end on a short stem. */
    strut(b, "frame", [end[0], end[1] - 0.5, end[2]], [at[0], at[1] + 3, at[2]], 0.7);
    b.add("frame", ball(1.5, 14, 10), { at: [at[0], at[1] + 3.2, at[2]] });
    /* Its cable: a short loop from its tail up into the arm, which carries it the rest of the way. */
    const tail: XYZ = [at[0] - dir[0] * 9, at[1] - dir[1] * 9, at[2] - dir[2] * 9];
    b.add("rubber", tube([tail, [tail[0] - dir[0] * 4, tail[1] - 2.5, tail[2] - dir[2] * 4], [end[0] + 1.5, end[1] - 4.5, end[2] - 5], [end[0] + 1, end[1] - 0.6, end[2] - 1.5]], 0.3, 28, 6));
  }

  /* ---------- the key light, on a pole at the back right ---------- */
  {
    const [kx, ky, kz] = DESK.keyLight;
    b.add("frame", slab(5, 7, 3.2, 0.8, 0.4), { at: [kx + 6, T, -30] });
    b.add("frame", box(4.6, 9, 1.2), { at: [kx + 6, T - 9, -33.9] });
    b.add("chrome", rod(1.1, ky - T - 6, 16), { at: [kx + 6, T + 3, -30] });
    b.add("frame", ball(1.6, 16, 12), { at: [kx + 6, ky - 3, -30] });
    const k = aim(DESK.keyLight, DESK.keyAim);
    b.add("plastic", panel(27, 18, 3, 1.2, 0.5), { at: [kx, ky - 9, kz], turn: [-(90 - k.turn[0]), k.turn[1], 0] });
    strut(b, "frame", [kx + 6, ky - 3, -30], [kx + 1, ky - 1, kz - 0.5], 0.7);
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

  /* ---------- the keyboard: a case and its keys, row by row, higher at the back ---------- */
  {
    const kx = -7;
    const kz = 17;
    const u = 1.9;
    const tip = 4;
    b.add("plastic", slab(36.4, 13.6, 2.3, 1, 0.5), { at: [kx, onMat, kz], turn: [tip, 0, 0] });
    const q = (n: number, w: number, mod = false): [number, boolean][] => Array.from({ length: n }, () => [w, mod] as [number, boolean]);
    /* Rows from the back: [width in keys, is it a modifier] ... a gap is a negative width. */
    const rows: [number, boolean][][] = [
      [[1, true], [-1, false], ...q(4, 1), [-0.5, false], ...q(4, 1), [-0.5, false], ...q(4, 1), [-0.5, false], ...q(3, 1, true)],
      [...q(13, 1), [2, true], [-0.5, false], ...q(3, 1, true)],
      [[1.5, true], ...q(12, 1), [1.5, true], [-0.5, false], ...q(3, 1, true)],
      [[1.75, true], ...q(11, 1), [2.25, true]],
      [[2.25, true], ...q(10, 1), [2.75, true], [-1.5, false], [1, true]],
      [[1.25, true], [1.25, true], [1.25, true], [6.25, false], [1.25, true], [1.25, true], [1.25, true], [1.25, true], [-0.5, false], ...q(3, 1, true)],
    ];
    rows.forEach((row, r) => {
      let x = kx - 17.5;
      const z = kz - 5.75 + r * u + (r > 0 ? 0.35 : 0);
      for (const [w, mod] of row) {
        if (w < 0) {
          x += -w * u;
          continue;
        }
        const cx = x + (w * u) / 2;
        const lift = onMat + 1.55 - (z + u / 2 - kz) * Math.tan((tip * Math.PI) / 180);
        b.add("key", slab(w * u - 0.26, u - 0.26, 1.05, 0.32, 0.26), { at: [cx, lift, z + u / 2], turn: [tip + (2.5 - r) * 1.4, 0, 0] }, mod ? [1.9, 1.85, 1.8] : [1, 1, 1]);
        x += w * u;
      }
    });
    shades.push([kx, onMat + 0.02, kz, 40, 17, 0.55]);
    /* Its cable, to the back. */
    b.add("rubber", tube([[kx + 10, onMat + 1, kz - 7], [kx + 13, onMat + 0.3, kz - 14], [kx + 9, T + 0.35, -12], [kx + 4, T + 0.35, -30], [kx + 2, T - 6, -36.5], [kx, T - 11, -27]], 0.25, 48, 6));
  }

  /* ---------- the mouse ---------- */
  b.add("plastic", ball(1, 28, 18), { at: [27, onMat + 1.05, 19], size: [3.2, 2.05, 5.9], turn: [0, -6, 0] });
  b.add("key", slab(0.5, 1.6, 0.6, 0.25, 0.2), { at: [27.2, onMat + 2.5, 16.6], turn: [0, -6, 0] }, [1.9, 1.9, 1.9]);
  shades.push([27, onMat + 0.02, 19, 9, 13, 0.7]);

  /* ---------- the button pad, tipped towards the chair, its keys lit faintly ---------- */
  {
    const px = -41;
    const pz = 14;
    const tip = 22;
    const c = Math.cos((tip * Math.PI) / 180);
    const n = Math.sin((tip * Math.PI) / 180);
    b.add("plastic", slab(12.4, 8.6, 1.6, 1, 0.5), { at: [px, onMat + 3.1, pz - 0.6], turn: [tip, 4, 0] });
    /* A wedge of a stand under it. */
    b.add("plastic", slab(11, 5, 3.2, 0.8, 0.4), { at: [px, onMat, pz - 2.4], turn: [0, 4, 0] });
    for (let r = 0; r < 3; r += 1) for (let k = 0; k < 5; k += 1) {
      const along = (r - 1) * 2.35;
      lit.add("lit", slab(1.75, 1.75, 0.4, 0.3, 0.12), { at: [px - 4.7 + k * 2.35 + along * 0.07, onMat + 3.1 + 1.6 * c - along * n, pz - 0.6 + along * c + 1.6 * n], turn: [tip, 4, 0] });
    }
    shades.push([px, onMat + 0.02, pz, 16, 13, 0.6]);
  }

  /* ---------- the enamel mug, its iron rim, and what is in it ---------- */
  {
    const [mx, mz] = [46, -4];
    b.add("enamel", turned([[0, 0.05], [3.6, 0], [4.05, 0.35], [4.15, 1.2], [4.15, 9.05], [4.02, 9.3], [3.84, 9.1], [3.84, 1.05], [0, 1.05]], 40), { at: [mx, T, mz] });
    b.add("rim", ring(4.0, 0.2, Math.PI * 2, 40), { at: [mx, T + 9.25, mz], turn: [90, 0, 0] });
    b.add("enamel", ring(2.55, 0.48, Math.PI * 1.15, 20), { at: [mx + 5.3, T + 5.1, mz], turn: [0, 30, -103] });
    const coffee = new CircleGeometry(3.84, 40);
    coffee.rotateX(-Math.PI / 2);
    b.add("coffee", coffee, { at: [mx, T + 7.6, mz] });
    shades.push([mx, T + 0.02, mz, 13, 13, 0.75]);
  }

  /* ---------- a notebook, shut, with a pencil on it ---------- */
  {
    const [nx, nz] = [-64, 17];
    b.add("cover", slab(14.8, 21, 0.4, 0.6, 0.18), { at: [nx, T, nz], turn: [0, 9, 0] });
    b.add("paper", slab(14.2, 20.4, 1.1, 0.4, 0.1), { at: [nx + 0.1, T + 0.32, nz], turn: [0, 9, 0] });
    b.add("cover", slab(14.8, 21, 0.4, 0.6, 0.18), { at: [nx, T + 1.4, nz], turn: [0, 9, 0] });
    const a = (158 * Math.PI) / 180;
    b.add("paper", rod(0.37, 15.5, 6), { at: [nx - 3.6, T + 2.2, nz + 6.5], turn: [90, 158, 0] });
    b.add("wood", rod(0.37, 1.8, 6, 0.08), { at: [nx - 3.6 + 15.5 * Math.sin(a), T + 2.2, nz + 6.5 + 15.5 * Math.cos(a)], turn: [90, 158, 0] });
    shades.push([nx, T + 0.02, nz, 20, 25, 0.7]);
  }

  /* ---------- headphones, hung on a hook at the left end ---------- */
  {
    const hx = -83.4;
    const hz = 10;
    const hook = T - 2.6 - 1.3;
    b.add("frame", box(8, 1.3, 2.4), { at: [-82.5, hook, hz] });
    b.add("frame", box(1.2, 3.4, 2.4), { at: [-86, hook, hz] });
    /* The band rests on the hook; a cup hangs from each end of it. */
    const top = hook + 1.3 + 0.85;
    b.add("plastic", ring(8.6, 0.85, Math.PI, 28), { at: [hx, top - 8.6, hz], turn: [0, 90, 0] });
    b.add("fabric", ring(8.0, 0.8, Math.PI * 0.5, 16), { at: [hx, top - 8.55, hz], turn: [0, 90, 45] });
    for (const s of [-1, 1]) {
      b.add("chrome", box(0.6, 7, 0.6), { at: [hx, top - 15.4, hz + s * 8.6] });
      b.add("plastic", rod(4.4, 3, 28), { at: [hx, top - 17.4, hz + (s > 0 ? 6 : -9)], turn: [90, 0, 0] });
      b.add("fabric", ring(3.3, 1.2, Math.PI * 2, 28), { at: [hx, top - 17.4, hz + s * 5.4] });
    }
  }

  /* ---------- the clock on the wall: its body and rim; the face and hands are added with its lights ---------- */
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

function buildChair(b: Bench, shades: Shade[]) {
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
    const [wx, , wz] = turnAbout([end[0], 0, end[2]], yaw, [cx, 0, cz]);
    shades.push([wx, 0.05, wz, 9, 9, 0.8]);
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
  put("frame", panel(34, 7, 2.2, 3, 0.8), [0, 64, -27.6], [-11, 0, 0]);
  /* The arms. */
  for (const s of [-1, 1]) {
    put("frame", slab(3.2, 6, 20, 1, 0.6), [s * 26.5, 40, -4]);
    put("frame", slab(4, 4, 6, 1, 0.6), [s * 24, 40, -4]);
    put("fabric", slab(7.5, 25, 2.6, 2.2, 1), [s * 26.5, 60, -2], [0, 0, 0], [0.8, 0.8, 0.8]);
  }
}

/* What only the desk has: the drawings on its screens, the clock's face and hands, the sign on the wall, and its own small lights. */
function deskExtras(build: DeskBuild, { scene, thing, keep, disc, at, anisotropy, sign }: Ctx): Extras {
  /* The screens: each a drawing in chalk, lit from behind, under a sheet of glass that catches the room. */
  const screens = build.screens.map((s) => {
    const [c, g] = drawingBoard(1024, 576);
    const tex = keep(new CanvasTexture(c));
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = anisotropy;
    const m = keep(new MeshStandardMaterial({ color: "#000000", roughness: 0.3, metalness: 0, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 1, envMapIntensity: 0.5 }));
    thing.add(new Mesh(keep(s.geometry), m));
    return { kind: s.kind, g, tex, m };
  });

  /* The button pad's keys and the height display: a faint chalk light of their own. */
  const litMat = keep(new MeshStandardMaterial({ color: "#0c0b0a", emissive: "#efe9df", emissiveIntensity: 0.4, roughness: 0.45, vertexColors: true }));
  thing.add(new Mesh(keep(build.lit), litMat));

  /* The key light's face. */
  const faceMat = keep(new MeshBasicMaterial({ color: "#e9dcc6" }));
  thing.add(new Mesh(keep(build.face), faceMat));

  /* The clock's face, and its two hands, set to New York time whenever a picture is drawn. */
  const [dialCanvas, dialG] = drawingBoard(512);
  const dialTex = keep(new CanvasTexture(dialCanvas));
  dialTex.colorSpace = SRGBColorSpace;
  dialTex.anisotropy = anisotropy;
  const dialMat = keep(new MeshStandardMaterial({ map: dialTex, roughness: 0.6, metalness: 0 }));
  thing.add(new Mesh(keep(build.dial), dialMat));
  const handMat = keep(new MeshStandardMaterial({ color: "#1a1715", roughness: 0.4, metalness: 0.5 }));
  const hands = [8.4, 12.6].map((len, i) => {
    const g = keep(new BoxGeometry(i ? 0.55 : 0.95, len + 2.4, 0.3));
    g.translate(0, len / 2 - 1.2, 0);
    const h = new Mesh(g, handMat);
    h.position.set(DESK.clock[0], DESK.clock[1], DESK.clock[2] + 2.1 + i * 0.35);
    thing.add(h);
    return h;
  });
  {
    const cap = new Mesh(keep(new BoxGeometry(1.4, 1.4, 0.5)), handMat);
    cap.position.set(DESK.clock[0], DESK.clock[1], DESK.clock[2] + 2.9);
    thing.add(cap);
  }
  const nyTime = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "numeric", hourCycle: "h23" });

  /*
   * The sign on the wall the desk stands against: Erkan's mark, lit by night the way a neon sign is, under the
   * clock and over the screens. It is the site's own picture of the mark (the clear one), handed in by the page,
   * so nothing of the mark is redrawn here and nothing is fetched from anywhere else. Its colours are shown as
   * they are, whatever the room's light.
   *
   * Three flat pieces on the wall: a wide, faint round light in the mark's own cyan (the light the sign throws on
   * the wall); the mark made soft, close round it; and the mark itself, sharp. The first two are seen only by
   * night. Nothing moves: the light is still.
   */
  const signLights: MeshBasicMaterial[] = [];
  if (sign) {
    const S = 512;
    const [sharpCanvas, sharpG] = drawingBoard(S);
    sharpG.clearRect(0, 0, S, S);
    sharpG.drawImage(sign, 0, 0, S, S);
    /*
     * The soft one: the mark drawn many times, each a little to one side and very faint, so its edges spread
     * the way light does. It is done twice over, so the spread is even. The mark takes three fifths of this
     * canvas, which leaves room all round for the light.
     */
    const B = 256;
    const inset = B * 0.2;
    const [once, onceG] = drawingBoard(B);
    const [softCanvas, softG] = drawingBoard(B);
    const spread = (g: CanvasRenderingContext2D, from: CanvasImageSource, x: number, y: number, w: number, r: number) => {
      const n = 16;
      g.clearRect(0, 0, B, B);
      g.globalAlpha = 1 / (n + 1);
      g.drawImage(from, x, y, w, w);
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2;
        const k = i % 2 ? r : r * 0.5;
        g.drawImage(from, x + Math.cos(a) * k, y + Math.sin(a) * k, w, w);
      }
      g.globalAlpha = 1;
    };
    spread(onceG, sign, inset, inset, B - inset * 2, B * 0.045);
    spread(softG, once, 0, 0, B, B * 0.035);
    const tex = (c: HTMLCanvasElement) => {
      const t = keep(new CanvasTexture(c));
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = anisotropy;
      return t;
    };
    const [sx, sy, sz] = DESK.sign;
    const piece = (size: number, z: number, m: MeshBasicMaterial, order: number) => {
      const mesh = new Mesh(keep(new PlaneGeometry(size, size)), m);
      mesh.position.set(sx, sy, z);
      mesh.renderOrder = order;
      thing.add(mesh);
    };
    const wide = keep(new MeshBasicMaterial({ map: disc, color: "#3bc0df", transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
    const near = keep(new MeshBasicMaterial({ map: tex(softCanvas), color: "#fff", transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
    const sharp = keep(new MeshBasicMaterial({ map: tex(sharpCanvas), transparent: true, depthWrite: false, toneMapped: false }));
    piece(DESK.signSize * 2.6, sz - 0.3, wide, 1);
    piece(DESK.signSize / 0.6, sz - 0.15, near, 2);
    piece(DESK.signSize, sz, sharp, 3);
    signLights.push(wide, near);
  }

  /* The small lights: the camera's (the flame at the desk), the screen's (the pilot), and the glow behind the screens. */
  const tallyCore = new Mesh(keep(new BoxGeometry(0.62, 0.62, 0.2)), keep(new MeshBasicMaterial({ color: "#000" })));
  tallyCore.position.set(...DESK.tally);
  const tallyGlow = new Sprite(keep(new SpriteMaterial({ map: disc, color: "#000", blending: AdditiveBlending, depthWrite: false, transparent: true })));
  tallyGlow.position.set(DESK.tally[0], DESK.tally[1], DESK.tally[2] + 0.5);
  tallyGlow.scale.set(6.5, 6.5, 1);
  const pilotCore = new Mesh(keep(new BoxGeometry(0.5, 0.22, 0.1)), keep(new MeshBasicMaterial({ color: "#000" })));
  pilotCore.position.set(...DESK.pilot);
  const pilotGlow = new Sprite(keep(new SpriteMaterial({ map: disc, color: "#000", blending: AdditiveBlending, depthWrite: false, transparent: true })));
  pilotGlow.position.set(DESK.pilot[0], DESK.pilot[1], DESK.pilot[2] + 0.3);
  pilotGlow.scale.set(2.8, 2.8, 1);
  /* The flame at the desk: a low warm glow on the wall behind the screens. */
  const biasMat = keep(new MeshBasicMaterial({ map: disc, color: "#000", blending: AdditiveBlending, depthWrite: false, transparent: true }));
  const bias = new Mesh(keep(new PlaneGeometry(330, 170)), biasMat);
  bias.position.set(0, 106, -89.2);
  thing.add(tallyCore, tallyGlow, pilotCore, pilotGlow, bias);

  /* The screens throw their own light forward, over the keyboard. */
  const glowOfScreens = new SpotLight("#fff", 1, 2.6, 1.15, 1, 2);
  glowOfScreens.position.copy(at([0, 108, -12]));
  glowOfScreens.target.position.copy(at([0, 60, 90]));
  /* The key light on its pole, aimed at the chair. */
  const key = new SpotLight("#fff", 1, 4, 0.7, 1, 2);
  key.position.copy(at(DESK.keyLight));
  key.target.position.copy(at(DESK.keyAim));
  /* And the warm light itself, behind the screens: it rims their backs and the pole. */
  const warm = new PointLight("#fff", 1, 2, 2);
  warm.position.copy(at([0, 112, -66]));
  scene.add(glowOfScreens, glowOfScreens.target, key, key.target, warm);

  return {
    paint(p: Paint) {
      /* A screen is its own light: it is drawn in chalk on iron whatever the hour. */
      const ink = { ground: "#100e0d", ink: "#efe9df", soft: "#bfbab1", note: "#9c9790" };
      for (const s of screens) {
        drawScreen(s.g, 1024, 576, s.kind, ink);
        s.tex.needsUpdate = true;
        s.m.emissiveIntensity = p.night ? 1 : 0.92;
      }
      litMat.emissiveIntensity = p.night ? 0.5 : 0.25;
      faceMat.color.setStyle(p.night ? "#e4d6bf" : "#f4eee4");
      drawDial(dialG, 512, p.night ? "#d9d2c6" : "#f1ece3", "#1a1715");
      dialTex.needsUpdate = true;

      (tallyCore.material as MeshBasicMaterial).color.setStyle(p.flame);
      tallyGlow.material.color.setStyle(p.flame);
      tallyGlow.material.opacity = p.night ? 0.95 : 0.45;
      (pilotCore.material as MeshBasicMaterial).color.setStyle(p.pilot);
      pilotGlow.material.color.setStyle(p.pilot);
      pilotGlow.material.opacity = p.night ? 0.8 : 0.25;
      biasMat.color.setStyle(p.flame);
      /* By morning the wall is in daylight, and the glow is not seen. */
      biasMat.opacity = p.night ? (p.high ? 0.5 : 0.28) : 0;
      /* The sign is lit by night, a little brighter at High heat. By morning it hangs unlit, and is seen by daylight. */
      if (signLights.length) {
        signLights[0].opacity = p.night ? (p.high ? 0.3 : 0.2) : 0;
        signLights[1].opacity = p.night ? (p.high ? 1 : 0.8) : 0;
      }

      glowOfScreens.color.setStyle("#e9eef2");
      glowOfScreens.intensity = p.night ? 3 : 0.5;
      key.color.setStyle("#fff0dc");
      key.intensity = p.night ? 6 : 1.2;
      warm.color.setStyle(p.flame);
      warm.intensity = p.night ? (p.high ? 0.8 : 0.32) : 0.06;
    },
    frame() {
      const parts = nyTime.formatToParts(new Date());
      const h = Number(parts.find((x) => x.type === "hour")?.value ?? 0);
      const m = Number(parts.find((x) => x.type === "minute")?.value ?? 0);
      hands[0].rotation.z = -((h % 12) + m / 60) * (Math.PI / 6);
      hands[1].rotation.z = -m * (Math.PI / 30);
    },
  };
}

/** The desk, ready for the stage: it stands where the plan draws it, in the desk's own room. */
export function deskFire(): Fire {
  const build = buildDesk();
  return {
    welded: build.welded,
    shades: build.shades,
    views: deskViews,
    room: "desk",
    /* The middle of the plan's desk. */
    origin: [620, 141],
    span: [-215, 215, -86, 222],
    light: { from: [-80, 310, 200], to: [4, 70, 0], angle: 0.6, power: 1 },
    shadeless: ["felt", "coffee"],
    extras: (ctx) => deskExtras(build, ctx),
  };
}
