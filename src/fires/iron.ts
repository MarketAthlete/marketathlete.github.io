/*
 * The house's two pieces of cast iron, made in code at full size, in
 * centimetres: the kettlebells on the training floor, with a block of chalk
 * beside them and a mat; and the skillet on the stove by the table, over a
 * lit burner, with the long table and its stools in front, bare.
 *
 * A kettlebell and a skillet are the same metal, and both are turned here
 * from one outline each. Neither is a picture of anything Erkan owns:
 * they stand where the plan draws them. Nothing has a name, a number or a
 * mark on it, and the table has nothing set on it.
 *
 * A first writing: on no page yet, and not yet looked at. The stage takes
 * only the desk until these have been seen and set right.
 */
import {
  AdditiveBlending,
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NormalBlending,
  PointLight,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
} from "three";
import { drawChalkDust, drawFlame } from "./drawings";
import { Bench, ball, box, drawingBoard, floorQuad, panel, ring, rod, slab, tube, turned, type XYZ } from "./kit";
import type { Ctx, Extras, Fire, Paint, Shade } from "./stage";

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** A point turned about the upright by `degY`, then moved. */
function turnAbout(p: XYZ, degY: number, by: XYZ): XYZ {
  const a = rad(degY);
  return [p[0] * Math.cos(a) + p[2] * Math.sin(a) + by[0], p[1] + by[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a) + by[2]];
}

/** A rod from `a` to `b`. */
function strut(b: Bench, m: string, a: XYZ, c: XYZ, r: number, sides = 10) {
  const d: XYZ = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const l = Math.hypot(d[0], d[1], d[2]);
  b.add(m, rod(r, l, sides), { at: a, turn: [deg(Math.acos(d[1] / l)), deg(Math.atan2(d[0], d[2])), 0] });
}

/* ---------- the training floor ---------- */

/**
 * A kettlebell: a ball of cast iron with a flat foot, two horns and a handle worn bright by hands. `R` is the ball's
 * radius; the whole stands about 2.7 R tall.
 */
function kettlebell(b: Bench, at: XYZ, R: number, yaw: number, shades: Shade[]) {
  /* The ball, turned: a flat foot half its width, then round to the top. */
  const cy = R * 0.866;
  const outline: [number, number][] = [[0, 0], [R * 0.46, 0]];
  for (let a = -60; a <= 90; a += 6) outline.push([R * Math.cos(rad(a)), cy + R * Math.sin(rad(a))]);
  b.add("cast", turned(outline, 44), { at, turn: [0, yaw, 0] });
  /* A flat face on the front and on the back, as a cast bell has. */
  for (const s of [-1, 1]) b.add("cast", rod(R * 0.44, 0.5, 32), { at: turnAbout([0, cy, s * (R * 0.905) - (s > 0 ? 0 : 0.5)], yaw, at), turn: [90, yaw, 0] });
  /* The handle: up from one shoulder, across, and down to the other. */
  const h = (x: number, y: number): XYZ => turnAbout([x * R, y * R, 0], yaw, at);
  b.add("worn", tube([h(-0.6, 1.56), h(-0.69, 1.93), h(-0.61, 2.3), h(-0.3, 2.53), h(0, 2.57), h(0.3, 2.53), h(0.61, 2.3), h(0.69, 1.93), h(0.6, 1.56)], R * 0.155, 64, 14));
  /* The horns thicken where they meet the ball. */
  for (const s of [-1, 1]) b.add("cast", rod(R * 0.27, R * 0.42, 20, R * 0.16), { at: h(s * 0.55, 1.42), turn: [0, yaw, -s * 12] });
  shades.push([at[0], 0.05, at[2], R * 1.9, R * 1.9, 1], [at[0], 0.04, at[2], R * 4.2, R * 4.2, 0.5]);
}

function buildFloor() {
  const b = new Bench();
  const shades: Shade[] = [];
  kettlebell(b, [-22, 0, -8], 11, 20, shades);
  kettlebell(b, [26, 0, 10], 9, -26, shades);
  /* A block of chalk, used at one corner, and the piece that broke off it. */
  b.add("chalk", slab(7.4, 5.2, 3.6, 0.5, 0.45), { at: [2, 0, 34], turn: [0, 24, 0] });
  b.add("chalk", slab(2.4, 2, 1.5, 0.4, 0.4), { at: [-6.5, 0, 38], turn: [0, -40, 0] });
  shades.push([2, 0.05, 34, 12, 10, 0.8]);
  /* The mat, where the plan lays it. */
  b.add("mat", slab(133, 82, 1.4, 2.4, 0.5), { at: [155.5, 0, 68] });
  shades.push([155.5, 0.04, 68, 150, 98, 0.45]);
  return { welded: b.weld(), shades };
}

function floorExtras({ thing, keep }: Ctx): Extras {
  /* Chalk dust on the floor round the block. */
  const [c, g] = drawingBoard(256);
  drawChalkDust(g, 256);
  const tex = keep(new CanvasTexture(c));
  tex.colorSpace = SRGBColorSpace;
  const dust = keep(new MeshStandardMaterial({ map: tex, transparent: true, roughness: 1, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  const m = new Mesh(keep(floorQuad(74, 62)), dust);
  m.position.set(0, 0.1, 30);
  m.receiveShadow = true;
  thing.add(m);
  return {
    paint(p: Paint) {
      /* By morning the floor is pale, and chalk on it is only a little paler. */
      dust.opacity = p.night ? 0.9 : 0.5;
    },
  };
}

/** The kettlebells, ready for the stage, where the plan draws them on the training floor. */
export function trainingFire(): Fire {
  const build = buildFloor();
  return {
    welded: build.welded,
    shades: build.shades,
    views: [
      /* Low, from the front right: two bells, the chalk, the corner of the mat. */
      { eye: [128, 58, 236], look: [8, 14, 6], fov: 26 },
      /* Nearer: the handle, worn bright. */
      { eye: [62, 34, 118], look: [-8, 17, 0], fov: 28 },
    ],
    room: "training",
    /* Between the plan's two kettlebells. */
    origin: [150, 166],
    span: [-106, 250, -106, 160],
    light: { from: [70, 250, 170], to: [0, 10, 4], angle: 0.52, power: 0.75 },
    shadeless: [],
    extras: floorExtras,
  };
}

/* ---------- the table, and its stove ---------- */

/** The burner that is lit, and the skillet on it: the plan's own lit burner, at the back right. */
const LIT: XYZ = [17, 90, -14];
const GRATE = 94.4;
/** The knob of the lit burner. */
const KNOB: XYZ = [14, 80.5, 32.1];

function buildStove() {
  const b = new Bench();
  const shades: Shade[] = [];

  /* ---------- the range: black enamel, on four feet ---------- */
  for (const x of [-33, 33]) for (const z of [-25, 25]) b.add("frame", rod(2.2, 4.2, 16), { at: [x, 0, z] });
  b.add("gloss", slab(76, 60, 83, 1.2, 0.5), { at: [0, 4, 0] });
  /* The oven door, its window, and a rail across it. */
  b.add("gloss", panel(68, 50, 1.4, 1, 0.45), { at: [0, 12, 30] });
  b.add("glass", panel(44, 20, 0.3, 1.5, 0.1), { at: [0, 30, 31.4] });
  b.add("chrome", rod(1.1, 60, 18), { at: [-30, 66.5, 35.2], turn: [0, 0, -90] });
  for (const x of [-26, 26]) b.add("chrome", rod(0.9, 3.8, 12), { at: [x, 66.5, 31.4], turn: [90, 0, 0] });
  /* The band of knobs. Four are off, their marks upright. The fifth is the lit burner's: the stage turns it. */
  b.add("gloss", panel(76, 9.4, 2, 0.8, 0.4), { at: [0, 75.8, 30] });
  for (const x of [-28, -14, 0, 28]) {
    b.add("plastic", turned(KNOB_OUTLINE, 28), { at: [x, KNOB[1], KNOB[2]], turn: [90, 0, 0] });
    b.add("enamel", box(0.5, 1.9, 0.14), { at: [x, KNOB[1] + 0.3, KNOB[2] + 3.42] });
  }
  /* The top, a low back to it, four burners, and the iron grates over them. */
  b.add("gloss", slab(78, 64, 3, 1.4, 0.6), { at: [0, 87, 0] });
  b.add("gloss", panel(78, 9, 2.4, 0.8, 0.5), { at: [0, 90, -32] });
  for (const x of [-17, 17]) {
    for (const z of [-14, 14]) {
      b.add("worn", rod(5.3, 0.8, 32), { at: [x, 90, z] });
      b.add("cast", turned([[0, 0], [4, 0], [4.4, 0.5], [4.2, 1.3], [0, 1.5]], 28), { at: [x, 90.8, z] });
      /* Four fingers reach in over each burner. */
      for (const a of [45, 135, 225, 315]) {
        b.add("cast", slab(1.6, 10.5, GRATE - 90.3, 0.5, 0.35), { at: [x + Math.sin(rad(a)) * 9.2, 90.3, z + Math.cos(rad(a)) * 9.2], turn: [0, a, 0] });
      }
    }
    for (const dx of [-15.4, 15.4]) b.add("cast", slab(1.7, 58, GRATE - 90.3, 0.6, 0.35), { at: [x + dx, 90.3, 0] });
    for (const z of [-28.2, 0, 28.2]) b.add("cast", slab(32.4, 1.7, GRATE - 90.3, 0.6, 0.35), { at: [x, 90.3, z] });
  }
  shades.push([0, 0.05, 0, 92, 78, 0.8]);

  /* ---------- the skillet: cast iron, turned from one outline, its handle towards the table ---------- */
  {
    const at: XYZ = [LIT[0], GRATE, LIT[2]];
    const yaw = -38;
    b.add("cast", turned([[0, 0], [9.6, 0], [10.1, 0.3], [12.4, 4.6], [12.6, 4.9], [12.3, 5.05], [12, 4.8], [9.8, 0.75], [0, 0.6]], 56), { at });
    b.add("cast", tube([[11.9, 7.4, 0], [15, 8.6, 0], [20, 9.6, 0], [25.6, 9.8, 0]], 1.3, 24, 10), { at, turn: [0, yaw, 0], size: [1, 0.55, 1] });
    b.add("cast", ring(1.75, 0.55, Math.PI * 2, 24), { at: turnAbout([27.4, 5.4, 0], yaw, at), turn: [90, yaw, 0] });
    b.add("cast", slab(4.6, 2.6, 0.9, 1, 0.3), { at: turnAbout([-13.4, 4, 0], yaw, at), turn: [0, yaw + 90, 0] });
  }

  /* ---------- the long table, bare, and six stools ---------- */
  {
    const [tx, tz] = [112, 107];
    b.add("oak", slab(178, 76, 3.6, 1.2, 0.5), { at: [tx, 70.4, tz] });
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) b.add("frame", slab(5, 5, 70.4, 0.6, 0.3), { at: [tx + sx * 82, 0, tz + sz * 31] });
      b.add("frame", slab(2, 57, 7, 0.4, 0.3), { at: [tx + sx * 82, 63.4, tz] });
    }
    for (const sz of [-1, 1]) b.add("frame", slab(159, 2, 7, 0.4, 0.3), { at: [tx, 63.4, tz + sz * 31] });
    shades.push([tx, 0.04, tz, 196, 92, 0.5]);
    for (const x of [50, 112, 174]) {
      for (const z of [52, 162]) {
        b.add("oak", turned([[0, 0], [13.6, 0], [14.6, 0.6], [14.6, 2.3], [13.8, 3.1], [0, 3.3]], 36), { at: [x, 44, z] });
        for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) strut(b, "frame", [x + sx * 12.5, 0, z + sz * 12.5], [x + sx * 8.5, 44.2, z + sz * 8.5], 1.15);
        b.add("frame", ring(14.4, 0.6, Math.PI * 2, 36), { at: [x, 17, z], turn: [90, 0, 0] });
        shades.push([x, 0.05, z, 36, 36, 0.55]);
      }
    }
  }
  return { welded: b.weld(), shades };
}

/** A knob, turned: a skirt, a grip, a face. It is built lying on its back and stood to face the room. */
const KNOB_OUTLINE: [number, number][] = [[0, 0], [2.7, 0], [2.7, 1.1], [2.15, 1.5], [2.15, 2.9], [1.8, 3.35], [0, 3.4]];

function stoveExtras({ scene, thing, keep, disc, at }: Ctx): Extras {
  /* The lit burner's knob, with its chalk mark: turned as far as the house's own heat is turned. */
  const knob = new Group();
  knob.position.set(...KNOB);
  {
    const k = new Bench();
    k.add("plastic", turned(KNOB_OUTLINE, 28), { turn: [90, 0, 0] });
    k.add("enamel", box(0.5, 1.9, 0.14), { at: [0, 0.3, 3.42] });
    const made = k.weld();
    const body = new Mesh(keep(made.get("plastic") as BufferGeometry), keep(new MeshStandardMaterial({ color: "#1b1918", roughness: 0.42, metalness: 0.05 })));
    const mark = new Mesh(keep(made.get("enamel") as BufferGeometry), keep(new MeshStandardMaterial({ color: "#efe9df", roughness: 0.3, metalness: 0 })));
    body.castShadow = true;
    knob.add(body, mark);
  }
  thing.add(knob);

  /* The flame: a ring of small tongues under the skillet, blue at the foot as a gas flame is, the house's flame above. */
  const [rampCanvas, rampG] = drawingBoard(8, 64);
  const ramp = keep(new CanvasTexture(rampCanvas));
  ramp.colorSpace = SRGBColorSpace;
  const flameMat = keep(new MeshBasicMaterial({ map: ramp, transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending }));
  {
    const f = new Bench();
    const n = 22;
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * 360;
      const tall = i % 2 ? 1 : 0.86;
      f.add("flame", turned([[0, 0], [0.5, 0.2], [0.72, 0.8], [0.6, 1.7], [0.3, 2.7], [0, 3.3]], 8), {
        at: [LIT[0] + Math.sin(rad(a)) * 4.7, 91.2, LIT[2] + Math.cos(rad(a)) * 4.7],
        turn: [38, a, 0],
        size: [1, tall, 1],
      });
    }
    thing.add(new Mesh(keep(f.weld().get("flame") as BufferGeometry), flameMat));
  }
  /* The pilot: the small steady light the flame is lit from. */
  const pilotMat = keep(new MeshBasicMaterial({ color: "#000" }));
  const pilot = new Mesh(keep(ball(0.55, 12, 8)), pilotMat);
  pilot.position.set(LIT[0] - 5.6, 91.3, LIT[2] + 3.4);
  const pilotGlow = new Sprite(keep(new SpriteMaterial({ map: disc, color: "#000", blending: AdditiveBlending, depthWrite: false, transparent: true })));
  pilotGlow.position.set(LIT[0] - 5.6, 91.4, LIT[2] + 3.6);
  pilotGlow.scale.set(4.2, 4.2, 1);
  const glow = new Sprite(keep(new SpriteMaterial({ map: disc, color: "#000", blending: AdditiveBlending, depthWrite: false, transparent: true })));
  glow.position.set(LIT[0], 93, LIT[2]);
  glow.scale.set(46, 30, 1);
  thing.add(pilot, pilotGlow, glow);

  /* The only warm light in the room: it reaches the top of the stove, the skillet's foot and the near edge of the table. */
  const fire = new PointLight("#fff", 1, 2.4, 2);
  fire.position.copy(at([LIT[0], 92.4, LIT[2]]));
  /* A second, higher, so the warmth is seen on what stands round the stove and not only under the pan. */
  const warmth = new PointLight("#fff", 1, 3.2, 2);
  warmth.position.copy(at([LIT[0] + 6, 112, LIT[2] + 14]));
  scene.add(fire, warmth);

  return {
    paint(p: Paint) {
      const tip = p.high ? "#ffd9a8" : p.flame;
      drawFlame(rampG, 64, p.pilot, p.flame, tip);
      ramp.needsUpdate = true;
      /* On a pale morning ground, light added to light is lost: the flame is laid over it instead. */
      flameMat.blending = p.night ? AdditiveBlending : NormalBlending;
      flameMat.opacity = p.night ? 1 : 0.92;
      flameMat.needsUpdate = true;
      pilotMat.color.setStyle(p.pilot);
      pilotGlow.material.color.setStyle(p.pilot);
      pilotGlow.material.opacity = p.night ? 0.9 : 0.3;
      glow.material.color.setStyle(p.flame);
      glow.material.opacity = p.night ? (p.high ? 0.5 : 0.3) : 0.1;
      fire.color.setStyle(p.flame);
      fire.intensity = (p.night ? 1.5 : 0.5) * (p.high ? 1.7 : 1);
      warmth.color.setStyle(p.flame);
      warmth.intensity = (p.night ? 1.6 : 0.3) * (p.high ? 1.7 : 1);
      /* The knob: at Medium a third of the way round, at High most of the way. */
      knob.rotation.z = rad(p.high ? -140 : -70);
    },
  };
}

/** The stove and the table, ready for the stage, where the plan draws them. */
export function stoveFire(): Fire {
  const build = buildStove();
  return {
    welded: build.welded,
    shades: build.shades,
    views: [
      /* From the front right, above: the table and its stools, the stove beyond, one burner lit. */
      { eye: [330, 200, 360], look: [62, 62, 44], fov: 30 },
      /* A seat at the table: across its bare top to the skillet and the flame under it. */
      { eye: [128, 116, 152], look: [20, 93, -10], fov: 30 },
    ],
    room: "table",
    /* The middle of the plan's stove. */
    origin: [424, 387],
    span: [-100, 300, -60, 290],
    light: { from: [150, 300, 260], to: [50, 70, 40], angle: 0.62, power: 1 },
    /* The wall behind the stove has a doorway in it on the plan: it is drawn on the floor here, and not stood up. */
    wall: false,
    extras: stoveExtras,
  };
}
