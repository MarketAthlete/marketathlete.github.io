/*
 * The workshop for the house's real things: the desk, the kettlebells, the
 * skillet. Everything here is made in code. No model, texture, picture or
 * font is fetched: shapes are turned, bent and pressed from numbers, and the
 * grain of iron, felt and chalk is drawn on a canvas, once.
 *
 * Units are centimetres, y is up, and a thing stands on y = 0.
 */
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  LatheGeometry,
  Object3D,
  RepeatWrapping,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export type XYZ = [number, number, number];

/* ---------- shapes ---------- */

/** A rectangle with round corners, centred on the origin. */
function roundRect(w: number, h: number, r: number) {
  const s = new Shape();
  const x = -w / 2;
  const y = -h / 2;
  const q = Math.max(0.01, Math.min(r, w / 2 - 0.01, h / 2 - 0.01));
  s.moveTo(x + q, y);
  s.lineTo(x + w - q, y);
  s.quadraticCurveTo(x + w, y, x + w, y + q);
  s.lineTo(x + w, y + h - q);
  s.quadraticCurveTo(x + w, y + h, x + w - q, y + h);
  s.lineTo(x + q, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - q);
  s.lineTo(x, y + q);
  s.quadraticCurveTo(x, y, x + q, y);
  return s;
}

/**
 * A slab lying flat: `w` wide (x), `d` deep (z), `h` tall (y), corners rounded by `r` seen from above, and every edge
 * softened by `b`. It stands on y = 0. A softened edge is what catches a line of light, and it is most of why a made
 * thing looks made.
 */
export function slab(w: number, d: number, h: number, r = 1, b = 0.4) {
  const bb = Math.min(b, h / 2 - 0.01, w / 2 - 0.02, d / 2 - 0.02);
  const g = new ExtrudeGeometry(roundRect(w - 2 * bb, d - 2 * bb, Math.max(0.01, r - bb)), {
    depth: Math.max(0.01, h - 2 * bb),
    bevelEnabled: bb > 0.02,
    bevelThickness: bb,
    bevelSize: bb,
    bevelSegments: 3,
    curveSegments: 5,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bb, 0);
  return g;
}

/** A panel standing up and facing the front (+z): `w` wide, `h` tall, `d` thick, its back on z = 0, its foot on y = 0. */
export function panel(w: number, h: number, d: number, r = 1, b = 0.3) {
  const bb = Math.min(b, d / 2 - 0.01, w / 2 - 0.02, h / 2 - 0.02);
  const g = new ExtrudeGeometry(roundRect(w - 2 * bb, h - 2 * bb, Math.max(0.01, r - bb)), {
    depth: Math.max(0.01, d - 2 * bb),
    bevelEnabled: bb > 0.02,
    bevelThickness: bb,
    bevelSize: bb,
    bevelSegments: 3,
    curveSegments: 5,
  });
  g.translate(0, h / 2, bb);
  return g;
}

export function box(w: number, h: number, d: number) {
  const g = new BoxGeometry(w, h, d);
  g.translate(0, h / 2, 0);
  return g;
}

/** A shape turned on a lathe about the upright, from [radius, height] pairs. */
export function turned(profile: [number, number][], segments = 32) {
  return new LatheGeometry(
    profile.map(([r, y]) => new Vector2(Math.max(0.0001, r), y)),
    segments,
  );
}

export function rod(r: number, h: number, segments = 14, rTop = r) {
  const g = new CylinderGeometry(rTop, r, h, segments, 1);
  g.translate(0, h / 2, 0);
  return g;
}

/** A tube along a curve through points: a cable, a handle, an arm. */
export function tube(points: XYZ[], r: number, segments = 48, sides = 8) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(p[0], p[1], p[2])), false, "centripetal", 0.5);
  return new TubeGeometry(curve, segments, r, sides, false);
}

export function ball(r: number, w = 24, h = 16) {
  return new SphereGeometry(r, w, h);
}

export function ring(r: number, t: number, arc = Math.PI * 2, segments = 32) {
  return new TorusGeometry(r, t, 8, segments, arc);
}

/* ---------- putting things together ---------- */

const place = new Object3D();
/* A part is rolled about z first, then tipped about x, then swung about the upright: so a rod stood up, tipped and
   swung ends where it is aimed. */
place.rotation.order = "YXZ";

export interface At {
  at?: XYZ;
  /** Degrees: tipped about x, swung about the upright (y), rolled about z. Applied roll first, swing last. */
  turn?: XYZ;
  size?: XYZ;
}

/**
 * Collects the parts of a thing by what they are made of, and welds each material's parts into one shape, so the
 * whole desk is drawn in a handful of calls. Each part can carry its own tint, written into the shape's colours.
 */
export class Bench {
  private parts = new Map<string, BufferGeometry[]>();

  add(material: string, g: BufferGeometry, { at = [0, 0, 0], turn = [0, 0, 0], size = [1, 1, 1] }: At = {}, tint: XYZ = [1, 1, 1]) {
    place.position.set(at[0], at[1], at[2]);
    place.rotation.set((turn[0] * Math.PI) / 180, (turn[1] * Math.PI) / 180, (turn[2] * Math.PI) / 180);
    place.scale.set(size[0], size[1], size[2]);
    place.updateMatrix();
    let p = g.index ? g.toNonIndexed() : g;
    p.applyMatrix4(place.matrix);
    if (!p.getAttribute("uv")) {
      const n = p.getAttribute("position").count;
      p.setAttribute("uv", new BufferAttribute(new Float32Array(n * 2), 2));
    }
    const n = p.getAttribute("position").count;
    const c = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 1) c.set(tint, i * 3);
    p.setAttribute("color", new BufferAttribute(c, 3));
    for (const name of Object.keys(p.attributes)) if (!["position", "normal", "uv", "color"].includes(name)) p.deleteAttribute(name);
    p = p.clearGroups ? (p.clearGroups(), p) : p;
    const list = this.parts.get(material) ?? [];
    list.push(p);
    this.parts.set(material, list);
    if (g !== p) g.dispose();
    return this;
  }

  /** One welded shape for each material. */
  weld(): Map<string, BufferGeometry> {
    const out = new Map<string, BufferGeometry>();
    for (const [m, list] of this.parts) {
      const g = mergeGeometries(list, false);
      if (g) {
        g.computeBoundingSphere();
        out.set(m, g);
      }
      for (const p of list) p.dispose();
    }
    this.parts.clear();
    return out;
  }
}

/* ---------- grain, drawn once ---------- */

/** A small, fast, repeatable sequence of numbers between 0 and 1. */
export function seeded(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w: number, h = w) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d") as CanvasRenderingContext2D] as const;
}

function texture(c: HTMLCanvasElement, repeat = 1, colour = false) {
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(repeat, repeat);
  if (colour) t.colorSpace = SRGBColorSpace;
  return t;
}

/**
 * The grain of a surface, grey on grey: cast iron's pits, a felt's fibres, a mesh's weave. Used to vary how rough a
 * surface is, and to give it a little relief.
 */
export function grain(kind: "iron" | "felt" | "mesh" | "speck", repeat = 1) {
  const size = kind === "mesh" ? 64 : 256;
  const [c, g] = canvas(size);
  const rnd = seeded(kind.length * 977 + size);
  g.fillStyle = "#808080";
  g.fillRect(0, 0, size, size);
  if (kind === "iron" || kind === "speck") {
    /* Sand-cast iron: fine pits, a few larger ones, and a soft mottling. */
    for (let i = 0; i < 70; i += 1) {
      const v = 108 + rnd() * 40;
      g.fillStyle = `rgba(${v},${v},${v},0.25)`;
      g.beginPath();
      g.arc(rnd() * size, rnd() * size, 10 + rnd() * 30, 0, Math.PI * 2);
      g.fill();
    }
    const pits = kind === "speck" ? 2600 : 5200;
    for (let i = 0; i < pits; i += 1) {
      const v = rnd() < 0.5 ? 40 + rnd() * 50 : 170 + rnd() * 60;
      g.fillStyle = `rgb(${v},${v},${v})`;
      const s = rnd() < 0.94 ? 1 : 2;
      g.fillRect(Math.floor(rnd() * size), Math.floor(rnd() * size), s, s);
    }
  } else if (kind === "felt") {
    for (let i = 0; i < 9000; i += 1) {
      const v = 90 + rnd() * 80;
      g.strokeStyle = `rgba(${v},${v},${v},0.35)`;
      const x = rnd() * size;
      const y = rnd() * size;
      const a = rnd() * Math.PI;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * 3, y + Math.sin(a) * 3);
      g.stroke();
    }
  } else {
    /* A woven mesh: a grid of small dark holes. */
    g.fillStyle = "#c8c8c8";
    g.fillRect(0, 0, size, size);
    g.fillStyle = "#303030";
    for (let y = 0; y < size; y += 4) for (let x = (y / 4) % 2 ? 2 : 0; x < size; x += 4) g.fillRect(x, y, 2, 2);
  }
  return texture(c, repeat);
}

/** A soft pool of shade, for under a foot or a base: what makes a thing stand on the floor rather than float over it. */
export function shade() {
  const [c, g] = canvas(128);
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(0,0,0,1)");
  r.addColorStop(0.35, "rgba(0,0,0,0.62)");
  r.addColorStop(0.7, "rgba(0,0,0,0.18)");
  r.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  return t;
}

/** A soft round light, white, for a glow that is tinted where it is used. */
export function glowDisc() {
  const [c, g] = canvas(128);
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.2, "rgba(255,255,255,0.5)");
  r.addColorStop(0.55, "rgba(255,255,255,0.12)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export { canvas as drawingBoard, texture as asTexture };

/** A flat quad lying on the floor, `w` by `d`, for a shade or a drawing. */
export function floorQuad(w: number, d: number) {
  const g = new BufferGeometry();
  const x = w / 2;
  const z = d / 2;
  g.setAttribute("position", new BufferAttribute(new Float32Array([-x, 0, -z, -x, 0, z, x, 0, z, -x, 0, -z, x, 0, z, x, 0, -z]), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1]), 2));
  return g;
}
