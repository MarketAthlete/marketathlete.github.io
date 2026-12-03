/*
 * The walk: the plan stood up as a house, drawn in chalk on iron and lit by
 * the flame at the table. This is the only file that loads three.js, and it
 * is loaded only when a visitor's device can walk (see components/Walk.tsx).
 *
 * It draws one picture when asked and never runs a loop of its own: the
 * walk moves only when the visitor scrolls, and once, when the house first
 * stands up. It reads nothing from the visitor and keeps nothing.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  PointLight,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { boxes, doors, type PlanRoom } from "@/plan/geometry";
import { CX, CZ, LEAF, WALL, doorStops, leaf, leafAngle, raise, stops, type Solid } from "./model";

/** The house's colours, read from the page, so the walk is always in the scheme and heat the visitor chose. */
export interface Paint {
  ground: string;
  surface: string;
  ink: string;
  inkSoft: string;
  inkNote: string;
  flame: string;
  pilot: string;
  /** Asia (night) or New York (morning). */
  night: boolean;
  /** The heat is High: the flame burns brighter. */
  high: boolean;
}

/** A word written on the floor, where the plan writes it. */
export interface FloorWord {
  text: string;
  x: number;
  y: number;
  size: number;
  tone: "ink" | "note" | "flame";
}

export interface Walk {
  /** How many stops the walk has. */
  readonly count: number;
  /** Draw the house with the visitor at `t` (0 is the front door) and the walls risen by `rise` (0 to 1). */
  draw(t: number, rise: number): void;
  /** The canvas's size in CSS pixels, and whether words cover its lower part (a phone) or sit beside it. */
  size(width: number, height: number, below: boolean): void;
  paint(p: Paint): void;
  /** Where the visitor stands at `t`, on the plan. */
  where(t: number, rise: number): [number, number];
  /** How long the last picture took to draw, in milliseconds. */
  readonly cost: number;
  dispose(): void;
}

const FOV = 30;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rad = (d: number) => (d * Math.PI) / 180;

/** A curve through the stops, so the walk turns corners instead of cutting them. */
function through(p0: number, p1: number, p2: number, p3: number, t: number) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

function geometry(s: Solid) {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(s.pos), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(s.nrm), 3));
  g.computeBoundingSphere();
  return g;
}

/* Chalk is never quite solid: a grain is taken out of every chalk line and every wall top. */
const GRAIN = "float chalkGrain = fract( sin( dot( floor( gl_FragCoord.xy / 1.5 ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );";

function chalkLine(color: string, width: number, dashed = false) {
  const m = new LineMaterial({ color, linewidth: width, transparent: true, dashed, dashSize: 4, gapSize: 9, fog: true });
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "gl_FragColor = vec4( diffuseColor.rgb, alpha );",
      `${GRAIN}\n\t\t\tgl_FragColor = vec4( diffuseColor.rgb, alpha * ( 0.58 + 0.42 * chalkGrain ) );`,
    );
  };
  return m;
}

function lines(points: number[], material: LineMaterial) {
  const g = new LineSegmentsGeometry().setPositions(points);
  const l = new LineSegments2(g, material);
  if (material.dashed) l.computeLineDistances();
  return l;
}

/** A flat disc or ring on the floor, as triangles. */
function disc(inner: number, outer: number, n = 28) {
  const s: Solid = { pos: [], nrm: [] };
  for (let i = 0; i < n; i += 1) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    const p = (r: number, a: number) => [Math.cos(a) * r, 0, Math.sin(a) * r];
    const quad = [p(inner, a0), p(outer, a0), p(outer, a1), p(inner, a1)];
    s.pos.push(...quad[0], ...quad[2], ...quad[1], ...quad[0], ...quad[3], ...quad[2]);
    for (let k = 0; k < 6; k += 1) s.nrm.push(0, 1, 0);
  }
  return geometry(s);
}

/** A flame: a drop of light, wider below, drawn from a turned outline. */
function drop() {
  const s: Solid = { pos: [], nrm: [] };
  const outline: [number, number][] = [[0, 0], [3.2, 2], [4.2, 5], [3.4, 9], [1.6, 13], [0, 17]];
  const n = 12;
  for (let i = 0; i < n; i += 1) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    for (let k = 0; k < outline.length - 1; k += 1) {
      const [r0, y0] = outline[k];
      const [r1, y1] = outline[k + 1];
      const v = [
        [Math.cos(a0) * r0, y0, Math.sin(a0) * r0],
        [Math.cos(a1) * r0, y0, Math.sin(a1) * r0],
        [Math.cos(a1) * r1, y1, Math.sin(a1) * r1],
        [Math.cos(a0) * r1, y1, Math.sin(a0) * r1],
      ];
      s.pos.push(...v[0], ...v[2], ...v[1], ...v[0], ...v[3], ...v[2]);
      for (let q = 0; q < 6; q += 1) s.nrm.push(0, 1, 0);
    }
  }
  return geometry(s);
}

/** The soft light round the flame: drawn once, as a picture. */
function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d") as CanvasRenderingContext2D;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,0.9)");
  r.addColorStop(0.25, "rgba(255,255,255,0.35)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function build(canvas: HTMLCanvasElement, words: FloorWord[], kept: Partial<Record<PlanRoom, boolean>>, hand: string, first: Paint): Walk {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  scene.background = new Color();
  scene.fog = new Fog(new Color(), 1000, 4000);
  const camera = new PerspectiveCamera(FOV, 1, 10, 8000);

  const house = raise(kept);
  const route = stops();
  const doorAt = doorStops(route);
  const disposable: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T) => {
    disposable.push(x);
    return x;
  };

  /* What rises: the walls and everything standing in the rooms. */
  const standing = new Group();
  scene.add(standing);

  const iron = keep(new MeshLambertMaterial({ color: "#000" }));
  iron.polygonOffset = true;
  iron.polygonOffsetFactor = 1;
  iron.polygonOffsetUnits = 1;
  standing.add(new Mesh(keep(geometry(house.iron)), iron));

  const tops = keep(new MeshBasicMaterial({ color: "#fff" }));
  tops.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `#include <opaque_fragment>\n${GRAIN}\ngl_FragColor.rgb *= 0.9 + 0.1 * chalkGrain;`,
    );
  };
  standing.add(new Mesh(keep(geometry(house.tops)), tops));

  const chalk = keep(chalkLine("#fff", 2));
  const soft = keep(chalkLine("#fff", 1.5));
  const dashed = keep(chalkLine("#fff", 1.3, true));
  standing.add(lines(house.chalk, chalk), lines(house.soft, soft));
  const floorLines = lines(house.dashed, dashed);
  scene.add(floorLines);

  /* The floor of the house. */
  const floorMat = keep(new MeshLambertMaterial({ color: "#000" }));
  {
    const f = house.floor;
    const s: Solid = { pos: [f.x0, 0, f.z0, f.x0, 0, f.z1, f.x1, 0, f.z1, f.x0, 0, f.z0, f.x1, 0, f.z1, f.x1, 0, f.z0], nrm: [] };
    for (let i = 0; i < 6; i += 1) s.nrm.push(0, 1, 0);
    scene.add(new Mesh(keep(geometry(s)), floorMat));
  }

  /* A lit room: the flame's light on the floor of the room the visitor is in, as the plan lights a room. */
  const litMat = keep(new MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0, depthWrite: false }));
  const lit = new Mesh(
    keep(geometry({ pos: [0, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0, 0], nrm: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0] })),
    litMat,
  );
  lit.position.y = 0.3;
  scene.add(lit);

  /* The doors: one buffer for all the leaves, written again whenever one turns. */
  const leafPos = new Float32Array(doors.length * LEAF);
  const leafNrm = new Float32Array(doors.length * LEAF);
  const leafGeo = keep(new BufferGeometry());
  leafGeo.setAttribute("position", new BufferAttribute(leafPos, 3));
  leafGeo.setAttribute("normal", new BufferAttribute(leafNrm, 3));
  const leaves = new Mesh(leafGeo, iron);
  leaves.frustumCulled = false;
  scene.add(leaves);
  const leafLineMat = keep(chalkLine("#fff", 1.6));
  /* Three edges a leaf: the same number of lines every time, so the buffer is written in place. */
  const leafEdges = new Float32Array(doors.length * 3 * 6);
  const leafLines = lines(Array.from(leafEdges), leafLineMat);
  leafLines.frustumCulled = false;
  scene.add(leafLines);
  let leafKey = "";

  /* The words on the floor, written in the hand, from one picture. */
  const wordCanvas = document.createElement("canvas");
  const wordTex = keep(new CanvasTexture(wordCanvas));
  wordTex.colorSpace = SRGBColorSpace;
  wordTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const wordMat = keep(new MeshBasicMaterial({ map: wordTex, transparent: true, depthWrite: false }));
  const PX = 3;
  const wordPlaces: { u0: number; v0: number; u1: number; v1: number; w: number }[] = [];
  {
    const g = wordCanvas.getContext("2d") as CanvasRenderingContext2D;
    wordCanvas.width = 1024;
    let x = 0;
    let y = 0;
    let rowH = 0;
    for (const w of words) {
      g.font = `${w.size * PX}px ${hand}`;
      const width = Math.ceil(g.measureText(w.text).width) + 8;
      const height = Math.ceil(w.size * PX * 1.4);
      if (x + width > 1024) {
        x = 0;
        y += rowH;
        rowH = 0;
      }
      wordPlaces.push({ u0: x, v0: y, u1: x + width, v1: y + height, w: width / PX });
      x += width;
      rowH = Math.max(rowH, height);
    }
    wordCanvas.height = Math.min(2048, 2 ** Math.ceil(Math.log2(y + rowH + 1)));
    const s: Solid = { pos: [], nrm: [] };
    const uv: number[] = [];
    words.forEach((w, i) => {
      const p = wordPlaces[i];
      const x0 = w.x - 4 / PX - CX;
      const x1 = x0 + p.w;
      const z0 = w.y - w.size * 1.02 - CZ;
      const z1 = z0 + (p.v1 - p.v0) / PX;
      s.pos.push(x0, 0, z0, x0, 0, z1, x1, 0, z1, x0, 0, z0, x1, 0, z1, x1, 0, z0);
      for (let k = 0; k < 6; k += 1) s.nrm.push(0, 1, 0);
      const H = wordCanvas.height;
      const [a, b, c, d] = [p.u0 / 1024, 1 - p.v0 / H, p.u1 / 1024, 1 - p.v1 / H];
      uv.push(a, b, a, d, c, d, a, b, c, d, c, b);
    });
    const g2 = geometry(s);
    g2.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
    const m = new Mesh(keep(g2), wordMat);
    m.position.y = 0.7;
    scene.add(m);
  }

  const writeWords = (p: Paint) => {
    const g = wordCanvas.getContext("2d") as CanvasRenderingContext2D;
    g.clearRect(0, 0, wordCanvas.width, wordCanvas.height);
    g.textBaseline = "alphabetic";
    words.forEach((w, i) => {
      const at = wordPlaces[i];
      g.font = `${w.size * PX}px ${hand}`;
      g.fillStyle = w.tone === "ink" ? p.ink : w.tone === "note" ? p.inkNote : p.flame;
      g.fillText(w.text, at.u0 + 4, at.v0 + w.size * PX * 1.02);
    });
    wordTex.needsUpdate = true;
  };

  /* The stove's flame, the pilot under it, and the light they give. */
  const flameMat = keep(new MeshBasicMaterial({ color: "#000" }));
  const flame = new Mesh(keep(drop()), flameMat);
  flame.position.set(house.stove[0], house.stove[1] + 1.5, house.stove[2]);
  const pilotMat = keep(new MeshBasicMaterial({ color: "#000" }));
  const pilot = new Mesh(keep(disc(0, 3.4, 16)), pilotMat);
  pilot.position.set(house.stove[0], house.stove[1] + 1.2, house.stove[2]);
  const glowMat = keep(new MeshBasicMaterial({ color: "#000", map: keep(glowTexture()), transparent: true, depthWrite: false, blending: AdditiveBlending }));
  const glow = new Mesh(keep(geometry({ pos: [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0], nrm: new Array<number>(18).fill(0) })), glowMat);
  glow.geometry.setAttribute("uv", new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), 2));
  glow.position.set(house.stove[0], house.stove[1] + 9, house.stove[2]);
  glow.scale.set(34, 34, 1);
  standing.add(flame, pilot);
  scene.add(glow);

  const fire = new PointLight("#fff", 1, 0, 1.5);
  fire.position.set(house.stove[0], house.stove[1] + 70, house.stove[2] + 10);
  const sky = new HemisphereLight("#fff", "#000", 1);
  const sun = new DirectionalLight("#fff", 1);
  sun.position.set(600, 900, 500);
  scene.add(fire, sky, sun, sun.target);

  /* "You are here": the pilot's own light, on the floor where the visitor stands. */
  const hereMat = keep(new MeshBasicMaterial({ color: "#000" }));
  const ringMat = keep(new MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.55, depthWrite: false }));
  const here = new Group();
  here.add(new Mesh(keep(disc(0, 7)), hereMat), new Mesh(keep(disc(13, 15.5)), ringMat));
  here.position.y = 1;
  scene.add(here);

  let width = 1;
  let height = 1;
  let below = false;
  /* On a phone the room's words cover the foot of the picture: the view is lifted, more as the walk gets under way. */
  let lift = -1;
  let lastCost = 0;
  let paintNow = first;

  function paint(p: Paint) {
    paintNow = p;
    const ground = new Color(p.ground);
    (scene.background as Color).copy(ground);
    scene.fog?.color.copy(ground);
    const ink = new Color(p.ink);
    tops.color.copy(ink);
    chalk.color.copy(ink);
    leafLineMat.color.copy(ink);
    soft.color.setStyle(p.inkSoft);
    dashed.color.setStyle(p.inkNote);
    floorMat.color.setStyle(p.surface);
    /* Iron by night, steel by day: the faces sit between the floor and the chalk. */
    iron.color.lerpColors(new Color(p.surface), ink, p.night ? 0.1 : 0.16);
    flameMat.color.setStyle(p.flame);
    glowMat.color.setStyle(p.flame);
    litMat.color.setStyle(p.flame);
    pilotMat.color.setStyle(p.pilot);
    hereMat.color.setStyle(p.pilot);
    ringMat.color.setStyle(p.pilot);
    fire.color.setStyle(p.flame);
    /* The flame's light pools round the table and is gone by the far rooms, which stay iron. */
    fire.intensity = (p.night ? 9000 : 1500) * (p.high ? 1.45 : 1);
    sky.color.setStyle(p.night ? p.inkNote : "#ffffff");
    sky.groundColor.setStyle(p.ground);
    sky.intensity = p.night ? 0.6 : 1.6;
    /* By night only the flame lights the house. A New York morning comes in from the east. */
    sun.color.setStyle(p.night ? p.inkSoft : "#fff6ea");
    sun.intensity = p.night ? 0.22 : 1.5;
    sun.position.set(p.night ? -300 : 900, 700, p.night ? 600 : 300);
    glow.visible = true;
    glowMat.opacity = p.night ? (p.high ? 0.95 : 0.75) : 0.18;
    writeWords(p);
  }

  /** The camera's place at a stop, blended between stops. */
  function view(t: number) {
    const n = route.length;
    const tt = clamp(t, 0, n - 1);
    const i = Math.min(n - 2, Math.floor(tt));
    const f = tt - i;
    /* The walk rests at each room: the move happens in the middle of each stretch of scrolling. */
    const g = smooth(clamp((f - 0.14) / 0.72));
    const at = (k: number) => route[clamp(k, 0, n - 1)];
    const a = at(i - 1);
    const b = at(i);
    const c = at(i + 1);
    const d = at(i + 2);
    return {
      i,
      g,
      lx: through(a.look[0], b.look[0], c.look[0], d.look[0], g),
      lz: through(a.look[1], b.look[1], c.look[1], d.look[1], g),
      hx: through(a.here[0], b.here[0], c.here[0], d.here[0], g),
      hz: through(a.here[1], b.here[1], c.here[1], d.here[1], g),
      side: lerp(below ? b.tall : b.side, below ? c.tall : c.side, g),
      steep: lerp(b.steep, c.steep, g),
      sw: lerp(b.span[0], c.span[0], g),
      sd: lerp(b.span[1], c.span[1], g),
    };
  }

  /** Shift the picture up by `l` (0 to 1): at 1 the point looked at sits a little above the middle of the space left above the words. */
  function frame(l: number) {
    if (Math.abs(l - lift) < 0.001) return;
    lift = l;
    const full = height * (1 + 0.24 * l);
    camera.aspect = width / full;
    if (l > 0) camera.setViewOffset(width, full, 0, full / 2 - height * (0.5 - 0.12 * l), width, height);
    else camera.clearViewOffset();
  }

  /** How far back the camera stands to see a span of floor (seen from `side`) at a steepness. */
  function distance(w0: number, d0: number, steep: number, side = 0) {
    const tan = Math.tan(rad(FOV / 2));
    const c = Math.abs(Math.cos(rad(side)));
    const n = Math.abs(Math.sin(rad(side)));
    const sw = w0 * c + d0 * n;
    const sd = w0 * n + d0 * c;
    const full = height * (1 + 0.24 * Math.max(0, lift));
    const availH = height * (below ? 0.9 - 0.26 * Math.max(0, lift) : 0.86);
    const availW = width * (below ? 0.94 : 0.92);
    const deep = sd * Math.sin(rad(steep)) + WALL * Math.cos(rad(steep));
    return Math.max((deep * full) / (2 * tan * availH), (sw * full) / (2 * tan * availW));
  }

  function draw(t: number, rise: number) {
    const start = performance.now();
    frame(below ? smooth(clamp(t * 1.6)) : 0);
    const v = view(t);
    /* Before the house stands up, the camera is straight above it: the plan. */
    const up = smooth(clamp(rise));
    /* From straight above, turned the way the first stop is seen: on a phone, the plan turned on its side. */
    const over = below ? route[0].tall : route[0].side;
    const steep = lerp(89.4, v.steep, up);
    const side = lerp(over, v.side, up);
    const lx = lerp(0, v.lx, up);
    const lz = lerp(0, v.lz, up);
    const flat = distance(1220, 780, 89.4, over);
    const dist = lerp(flat, distance(v.sw, v.sd, v.steep, v.side), up);
    const ce = Math.cos(rad(steep));
    camera.position.set(lx + Math.sin(rad(side)) * ce * dist, Math.sin(rad(steep)) * dist, lz + Math.cos(rad(side)) * ce * dist);
    camera.lookAt(lx, 0, lz);
    camera.near = Math.max(10, dist * 0.2);
    camera.far = dist * 4;
    camera.updateProjectionMatrix();
    if (scene.fog) {
      scene.fog.near = dist * 0.95;
      scene.fog.far = dist * 2.6;
    }

    /* The walls rise a little ahead of the camera's tilt. */
    const tall = Math.max(0.002, smooth(clamp((rise - 0.05) / 0.7)));
    standing.scale.set(1, tall, 1);

    /* The visitor's spot, on the floor. */
    const standX = lerp(route[0].here[0], v.hx, up);
    const standZ = lerp(route[0].here[1], v.hz, up);
    here.position.set(standX, 1, standZ);

    /* The room the visitor is in is lit, faintly, as on the plan. */
    const nearest = route[v.g < 0.5 ? v.i : v.i + 1];
    const settle = 1 - Math.abs(v.g - (v.g < 0.5 ? 0 : 1)) * 2;
    const room = nearest.id in boxes ? boxes[nearest.id as PlanRoom] : null;
    if (room && up > 0.99) {
      lit.position.set(room.x - CX, 0.3, room.y - CZ);
      lit.scale.set(room.w, 1, room.h);
      litMat.opacity = (paintNow.night ? 0.1 : 0.08) * (paintNow.high ? 1.5 : 1) * smooth(clamp(settle));
    } else litMat.opacity = 0;

    /* Each door opens as the walk reaches its room. A kept room's door stands open. */
    const angles = doors.map((d, k) => {
      const near = 1 - clamp(Math.abs(t - doorAt[k]) / 0.8);
      return leafAngle(d, kept[d.room] ? 1 : smooth(near));
    });
    const key = angles.map((a) => a.toFixed(3)).join() + tall.toFixed(3);
    if (key !== leafKey) {
      leafKey = key;
      doors.forEach((d, k) => leafEdges.set(leaf(d, angles[k], leafPos, leafNrm, k * LEAF, tall).edges, k * 18));
      leafGeo.getAttribute("position").needsUpdate = true;
      leafGeo.getAttribute("normal").needsUpdate = true;
      const edgeBuffer = leafLines.geometry.getAttribute("instanceStart").data;
      if (edgeBuffer) {
        edgeBuffer.array.set(leafEdges);
        edgeBuffer.needsUpdate = true;
      }
    }

    glow.lookAt(camera.position.x, camera.position.y, camera.position.z);
    glow.visible = tall > 0.3;
    renderer.render(scene, camera);
    lastCost = performance.now() - start;
  }

  function size(w: number, h: number, under: boolean) {
    width = Math.max(1, w);
    height = Math.max(1, h);
    below = under;
    /* Never more than about two million pixels, and never above twice the screen. */
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2_200_000 / (width * height)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    lift = -1;
    frame(0);
    camera.updateProjectionMatrix();
  }

  function where(t: number, rise: number): [number, number] {
    const v = view(t);
    const up = smooth(clamp(rise));
    return [lerp(route[0].here[0], v.hx, up) + CX, lerp(route[0].here[1], v.hz, up) + CZ];
  }

  paint(first);

  return {
    count: route.length,
    draw,
    size,
    paint,
    where,
    get cost() {
      return lastCost;
    },
    dispose() {
      leafLines.geometry.dispose();
      for (const d of disposable) d.dispose();
      renderer.dispose();
    },
  };
}
