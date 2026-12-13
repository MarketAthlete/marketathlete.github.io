/*
 * The stage a real thing stands on: the room's own floor, with its plan drawn
 * on it in chalk; the room's back wall, stood up; one soft light from above;
 * the thing's own lights; and a camera that moves only when the visitor
 * scrolls. By night (Asia) the room is dark iron and the light pools round the
 * thing. By morning (New York) the page itself is the floor, and the thing
 * throws a long soft shade across it.
 *
 * Loaded only when the device can take it (see components/Fire.tsx). It draws
 * one picture when asked and never runs a loop of its own. It reads nothing
 * from the visitor and keeps nothing. No model, texture, picture or font is
 * fetched: everything is made here, from numbers.
 */
import {
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  OrthographicCamera,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  SpotLight,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  type Texture,
  type WebGLRenderTarget,
} from "three";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { boxes, walls, type PlanRoom } from "@/plan/geometry";
import { deskFire } from "./desk";
import { drawFloorPlan, hereSpot, PLAN_CM } from "./drawings";
import { asTexture, drawingBoard, floorQuad, glowDisc, grain, shade, type XYZ } from "./kit";

/** The house's colours, read from the page, so the stage is always in the scheme and heat the visitor chose. */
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

/* The desk is the one fire on a page so far. The kettlebells and the stove are written (iron.ts) but not yet seen. */
export type Kind = "desk";

export interface Stage {
  /** How many places the camera rests at. */
  readonly count: number;
  /** Draw with the camera at `t` (0 is the first place). */
  draw(t: number): void;
  /** The canvas's size in CSS pixels, and whether words cover its lower part (a phone) or sit beside it. */
  size(width: number, height: number, below: boolean): void;
  paint(p: Paint): void;
  /**
   * How much of the drafting lies over the real thing, from 1 (the thing drawn in chalk, its hidden lines hidden,
   * on the page's own ground) to 0 (the real thing alone). The page plays it once, as the thing first appears.
   */
  draft(k: number): void;
  /** How long the last picture took to draw, in milliseconds, and how much was in it. */
  readonly cost: number;
  readonly triangles: number;
  dispose(): void;
}

/** A place the camera rests: where it stands and what it looks at, in centimetres, and how wide it sees. */
export interface View {
  eye: XYZ;
  look: XYZ;
  fov: number;
}

/** Where a soft shade lies under a foot or a base: x, y, z, width, depth, strength. */
export type Shade = [number, number, number, number, number, number];

/** What the stage lends a thing for its own lights and drawings. */
export interface Ctx {
  scene: Scene;
  /** Everything in centimetres goes in here. */
  thing: Group;
  keep<T extends { dispose(): void }>(x: T): T;
  /** A soft round light, white, to be tinted. */
  disc: Texture;
  /** Centimetres to the scene's own measure, for a light's place. */
  at(p: XYZ): Vector3;
  anisotropy: number;
  /** Erkan's mark, as this site's own picture of it, when the page could hand it in: for the sign on the wall. */
  sign: CanvasImageSource | null;
}

/** What a thing does when the colours change, and just before each picture. */
export interface Extras {
  paint(p: Paint): void;
  frame?(): void;
}

/** One of the house's real things, ready for the stage. */
export interface Fire {
  /** Its parts, welded: one shape for each material. */
  welded: Map<string, BufferGeometry>;
  shades: Shade[];
  views: View[];
  /** The room it stands in, and the point of the plan that lies under the middle of the stage. */
  room: PlanRoom;
  origin: [number, number];
  /** The part of the floor the plan is drawn on, in centimetres: x from, x to, z from, z to. */
  span: [number, number, number, number];
  /** Where the one soft light stands, what it is aimed at, and how wide it opens. */
  light: { from: XYZ; to: XYZ; angle: number; power: number };
  /** False where the plan's back wall has a doorway behind the thing: it is then drawn on the floor, not stood up. */
  wall?: boolean;
  /** Which materials throw no shade. */
  shadeless?: string[];
  extras(ctx: Ctx): Extras;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const M = 0.01;
/** How tall the room's wall stands. */
const WALL = 250;

/** A curve through the places, so the camera turns corners instead of cutting them. */
function through(p0: number, p1: number, p2: number, p3: number, t: number) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

/** A studio, built in code and blurred into light: what the iron, the enamel and the chrome reflect. */
function studio(p: Paint) {
  const s = new Scene();
  const room = new Mesh(new BoxGeometry(12, 7, 12), new MeshBasicMaterial({ color: p.night ? "#0b0908" : "#b9bdc0", side: BackSide }));
  room.position.y = 3;
  s.add(room);
  const glow = (w: number, h: number, colour: string, k: number, at: XYZ, turn: XYZ) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(colour).multiplyScalar(k), side: DoubleSide }));
    m.position.set(at[0], at[1], at[2]);
    m.rotation.set(turn[0], turn[1], turn[2]);
    s.add(m);
  };
  /* A broad soft box overhead and in front, a tall strip to the left, a low warm strip behind, a pale wall to the right. */
  glow(3.4, 2.2, p.night ? "#fff4e6" : "#ffffff", p.night ? 7 : 3.2, [-0.6, 4.4, 1.4], [Math.PI / 2, 0, 0]);
  glow(0.55, 2.8, "#fff1df", p.night ? 4.5 : 2, [-3.6, 1.9, 0.6], [0, Math.PI / 2, 0]);
  glow(3, 0.45, p.flame, p.night ? (p.high ? 3 : 1.5) : 0.4, [0, 1.1, -3.8], [0, 0, 0]);
  glow(2.2, 2.2, p.night ? "#cfdbe8" : "#ffffff", p.night ? 0.7 : 2.6, [4.2, 2.1, 0.4], [0, -Math.PI / 2, 0]);
  return s;
}

const fires: Record<Kind, () => Fire> = { desk: deskFire };

export function build(canvas: HTMLCanvasElement, kind: Kind, words: { name: string; sign?: CanvasImageSource | null }, hand: string, first: Paint): Stage {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  renderer.outputColorSpace = SRGBColorSpace;
  /* The tone a product is shown in: colours stay what they are, and only the brightest lights are eased. */
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  /* Nothing on the stage moves, so its shade is worked out once for each light, not for every picture. */
  renderer.shadowMap.autoUpdate = false;

  const scene = new Scene();
  scene.background = new Color();
  scene.fog = new Fog(new Color(), 4, 12);
  const camera = new PerspectiveCamera(30, 1, 0.1, 40);
  const pmrem = new PMREMGenerator(renderer);
  let env: WebGLRenderTarget | null = null;

  const disposable: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T) => {
    disposable.push(x);
    return x;
  };
  const at = (p: XYZ) => new Vector3(p[0] * M, p[1] * M, p[2] * M);
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const fire = fires[kind]();

  /* ---------- what things are made of: told apart by how rough they are more than by their colour ---------- */
  /* A pressed part's own measure runs in centimetres, a turned part's from 0 to 1: so each grain is laid at its own size. */
  const ironGrain = keep(grain("iron", 0.07));
  const castGrain = keep(grain("iron", 2));
  const floorGrain = keep(grain("iron", 30));
  const feltGrain = keep(grain("felt", 0.1));
  const meshGrain = keep(grain("mesh", 0.5));
  const grilleGrain = keep(grain("mesh", 9));
  const speck = keep(grain("speck", 0.1));
  const std = (o: ConstructorParameters<typeof MeshStandardMaterial>[0]) => keep(new MeshStandardMaterial({ vertexColors: true, ...o }));
  const mats: Record<string, MeshStandardMaterial> = {
    /* the desk */
    frame: std({ color: "#2b2724", roughness: 0.48, metalness: 0.7, roughnessMap: ironGrain, envMapIntensity: 1 }),
    top: std({ color: "#211d1a", roughness: 0.4, metalness: 0.55, roughnessMap: ironGrain, bumpMap: ironGrain, bumpScale: 0.25, envMapIntensity: 0.9 }),
    felt: std({ color: "#45403b", roughness: 0.98, metalness: 0, bumpMap: feltGrain, bumpScale: 1.4 }),
    plastic: std({ color: "#1b1918", roughness: 0.42, metalness: 0.05, envMapIntensity: 0.8 }),
    key: std({ color: "#2a2725", roughness: 0.36, metalness: 0.02, envMapIntensity: 0.7 }),
    chrome: std({ color: "#d8d3cb", roughness: 0.16, metalness: 1, envMapIntensity: 1.3 }),
    rubber: std({ color: "#121110", roughness: 0.74, metalness: 0 }),
    glass: std({ color: "#060608", roughness: 0.04, metalness: 0.3, envMapIntensity: 1.6 }),
    grille: std({ color: "#454039", roughness: 0.5, metalness: 0.8, bumpMap: grilleGrain, bumpScale: 1.4 }),
    enamel: std({ color: "#efe9df", roughness: 0.2, metalness: 0, envMapIntensity: 1 }),
    rim: std({ color: "#1d1a18", roughness: 0.35, metalness: 0.5 }),
    coffee: std({ color: "#1d130c", roughness: 0.05, metalness: 0, envMapIntensity: 1.4 }),
    cover: std({ color: "#2f2823", roughness: 0.7, metalness: 0, bumpMap: feltGrain, bumpScale: 0.4 }),
    paper: std({ color: "#e8e1d5", roughness: 0.85, metalness: 0 }),
    wood: std({ color: "#b48756", roughness: 0.7, metalness: 0 }),
    fabric: std({ color: "#2a2623", roughness: 0.96, metalness: 0, bumpMap: feltGrain, bumpScale: 0.9 }),
    mesh: std({ color: "#201d1b", roughness: 0.82, metalness: 0.1, bumpMap: meshGrain, bumpScale: 1.6 }),
    /* the two pieces of cast iron, and what stands round them */
    cast: std({ color: "#1e1b19", roughness: 0.62, metalness: 0.78, roughnessMap: castGrain, bumpMap: castGrain, bumpScale: 0.9, envMapIntensity: 1 }),
    worn: std({ color: "#4a4540", roughness: 0.4, metalness: 0.92, roughnessMap: castGrain, envMapIntensity: 1.1 }),
    chalk: std({ color: "#f3eee5", roughness: 1, metalness: 0, bumpMap: speck, bumpScale: 0.5 }),
    mat: std({ color: "#191716", roughness: 0.9, metalness: 0, bumpMap: speck, bumpScale: 0.7 }),
    gloss: std({ color: "#0e0d0c", roughness: 0.2, metalness: 0.05, envMapIntensity: 1.2 }),
    oak: std({ color: "#33251b", roughness: 0.56, metalness: 0, bumpMap: feltGrain, bumpScale: 0.25, envMapIntensity: 0.8 }),
  };

  /* ---------- the thing itself ---------- */
  const thing = new Group();
  thing.scale.set(M, M, M);
  scene.add(thing);
  const shadeless = new Set(fire.shadeless ?? []);
  for (const [name, g] of fire.welded) {
    const mesh = new Mesh(keep(g), mats[name] ?? mats.plastic);
    mesh.castShadow = !shadeless.has(name);
    mesh.receiveShadow = true;
    thing.add(mesh);
  }

  /* ---------- the floor: iron by night; by morning, the page itself, showing only the shade that falls on it ---------- */
  const floorMat = keep(new MeshStandardMaterial({ color: "#000", roughness: 0.84, metalness: 0.1, roughnessMap: floorGrain, envMapIntensity: 0.5 }));
  const floor = new Mesh(keep(floorQuad(2400, 2400)), floorMat);
  floor.receiveShadow = true;
  const dayFloorMat = keep(new ShadowMaterial({ color: "#20242a", opacity: 0.3 }));
  const dayFloor = new Mesh(floor.geometry, dayFloorMat);
  dayFloor.receiveShadow = true;
  thing.add(floor, dayFloor);

  /* ---------- the room's back wall, stood up from the plan's own lines, doorways and all; its top is chalk ---------- */
  const box = boxes[fire.room];
  const [ox, oy] = fire.origin;
  const wallZ = (box.y - oy) * PLAN_CM;
  const wallMat = keep(new MeshStandardMaterial({ color: "#000", roughness: 0.94, metalness: 0 }));
  const wallTopMat = keep(new MeshBasicMaterial({ color: "#fff" }));
  const stood: Mesh[] = [];
  for (const [x1, y1, x2, y2] of walls) {
    if (fire.wall === false || y1 !== box.y || y2 !== box.y) continue;
    const a = (Math.min(x1, x2) - ox) * PLAN_CM - 4;
    const b = (Math.max(x1, x2) - ox) * PLAN_CM + 4;
    const wall = new Mesh(keep(new BoxGeometry(b - a, WALL, 8)), wallMat);
    wall.position.set((a + b) / 2, WALL / 2, wallZ - 4);
    wall.receiveShadow = true;
    wall.castShadow = true;
    const top = new Mesh(keep(new BoxGeometry(b - a, 0.6, 8.4)), wallTopMat);
    top.position.set((a + b) / 2, WALL + 0.3, wallZ - 4);
    thing.add(wall, top);
    stood.push(wall);
  }

  /* ---------- the room's plan, drawn on the floor in chalk round the thing ---------- */
  const [sx0, sx1, sz0, sz1] = fire.span;
  const PX = 4;
  const [planCanvas, planG] = drawingBoard((sx1 - sx0) * PX, (sz1 - sz0) * PX);
  const planTex = keep(asTexture(planCanvas, 1, true));
  planTex.anisotropy = anisotropy;
  const planMat = keep(new MeshStandardMaterial({ map: planTex, transparent: true, roughness: 1, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, envMapIntensity: 0.4 }));
  const plan = new Mesh(keep(floorQuad(sx1 - sx0, sz1 - sz0)), planMat);
  plan.position.set((sx0 + sx1) / 2, 0.08, (sz0 + sz1) / 2);
  plan.receiveShadow = true;
  thing.add(plan);

  /* ---------- "You are here": the pilot's own light, on the floor where the plan puts it ---------- */
  const hereMat = keep(new MeshBasicMaterial({ color: "#000" }));
  const ringMat = keep(new MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.55, depthWrite: false }));
  {
    const ringOf = (inner: number, outer: number) => {
      const n = 40;
      const pos: number[] = [];
      for (let i = 0; i < n; i += 1) {
        const a0 = (i / n) * Math.PI * 2;
        const a1 = ((i + 1) / n) * Math.PI * 2;
        const q = (r: number, a: number) => [Math.cos(a) * r, 0, Math.sin(a) * r];
        pos.push(...q(inner, a0), ...q(outer, a1), ...q(outer, a0), ...q(inner, a0), ...q(inner, a1), ...q(outer, a1));
      }
      const g = keep(new BufferGeometry());
      g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
      return g;
    };
    const [hx, hz] = hereSpot(fire.room, fire.origin);
    const here = new Group();
    here.add(new Mesh(ringOf(0, 6.5), hereMat), new Mesh(ringOf(12, 14.5), ringMat));
    here.position.set(hx, 0.3, hz);
    thing.add(here);
  }

  /* ---------- shade under every foot and base: what makes a thing stand on the floor ---------- */
  const shadeMat = keep(new MeshBasicMaterial({ color: "#000", map: keep(shade()), transparent: true, depthWrite: false, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  {
    const pos: number[] = [];
    const uv: number[] = [];
    const col: number[] = [];
    for (const [x, y, z, w, d, k] of fire.shades) {
      const a = w / 2;
      const b = d / 2;
      pos.push(x - a, y, z - b, x - a, y, z + b, x + a, y, z + b, x - a, y, z - b, x + a, y, z + b, x + a, y, z - b);
      uv.push(0, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1);
      for (let i = 0; i < 6; i += 1) col.push(1, 1, 1, k);
    }
    const g = keep(new BufferGeometry());
    g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
    g.setAttribute("color", new BufferAttribute(new Float32Array(col), 4));
    thing.add(new Mesh(g, shadeMat));
  }

  /* ---------- light ---------- */
  /* One soft light from above and in front: the light a thing is shown in. It falls away to nothing within a body length. */
  const over = new SpotLight("#fff", 1, 0, fire.light.angle, 1, 2);
  over.position.copy(at(fire.light.from));
  over.target.position.copy(at(fire.light.to));
  over.castShadow = true;
  over.shadow.bias = -0.0005;
  over.shadow.normalBias = 0.012;
  over.shadow.radius = 4;
  over.shadow.camera.near = 0.8;
  over.shadow.camera.far = 8;
  const fill = new HemisphereLight("#fff", "#000", 1);
  /* A New York morning comes in low from the east. */
  const sun = new DirectionalLight("#fff", 1);
  sun.position.copy(at([420, 250, 260]));
  sun.target.position.copy(at([0, 50, 0]));
  sun.castShadow = true;
  sun.shadow.camera.left = -3;
  sun.shadow.camera.right = 3;
  sun.shadow.camera.top = 3;
  sun.shadow.camera.bottom = -3;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 12;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.015;
  sun.shadow.radius = 5;
  scene.add(over, over.target, fill, sun, sun.target);

  const extras = fire.extras({ scene, thing, keep, disc: keep(glowDisc()), at, anisotropy, sign: words.sign ?? null });

  /*
   * ---------- the drafting: computer-aided drafting, then the real thing ----------
   * The same thing, drawn the way a drafting program draws a model before it is rendered: its edges in chalk, on
   * the page's own ground, with every line that a nearer face would hide left hidden, and the room's plan on the
   * floor. It is laid over the real picture: first the page's ground, as thick as the drafting is strong, then the
   * chalk lines. As the drafting fades, the real thing comes up through it. It is built only when the page asks
   * for it, once, and it changes nothing else.
   */
  let draftK = 0;
  let draft: { veilScene: Scene; lineScene: Scene; veil: MeshBasicMaterial; line: LineMaterial; plan: MeshBasicMaterial } | null = null;
  const veilCam = new OrthographicCamera(-1, 1, 1, -1, 0, 2);

  function makeDraft() {
    const veilScene = new Scene();
    const veil = keep(new MeshBasicMaterial({ color: "#000", transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    const sheet = new Mesh(keep(new PlaneGeometry(2, 2)), veil);
    sheet.position.z = -1;
    sheet.frustumCulled = false;
    veilScene.add(sheet);

    const lineScene = new Scene();
    const group = new Group();
    group.scale.set(M, M, M);
    lineScene.add(group);
    /* Only depth: the faces hide what is behind them, and draw nothing. */
    const hide = keep(new MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
    const points: number[] = [];
    const edgesOf = (g: BufferGeometry, dx = 0, dy = 0, dz = 0) => {
      const e = new EdgesGeometry(g, 28);
      const a = e.getAttribute("position").array;
      for (let i = 0; i < a.length; i += 3) points.push(a[i] + dx, a[i + 1] + dy, a[i + 2] + dz);
      e.dispose();
    };
    for (const g of fire.welded.values()) {
      group.add(new Mesh(g, hide));
      edgesOf(g);
    }
    for (const w of stood) {
      const m = new Mesh(w.geometry, hide);
      m.position.copy(w.position);
      group.add(m);
      edgesOf(w.geometry, w.position.x, w.position.y, w.position.z);
    }
    /* The chalk is never quite solid: the same grain as the walk's lines. */
    const line = keep(new LineMaterial({ color: "#fff", linewidth: 1.6, transparent: true }));
    line.toneMapped = false;
    line.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "gl_FragColor = vec4( diffuseColor.rgb, alpha );",
        "float chalkGrain = fract( sin( dot( floor( gl_FragCoord.xy / 1.5 ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );\n\t\t\tgl_FragColor = vec4( diffuseColor.rgb, alpha * ( 0.62 + 0.38 * chalkGrain ) );",
      );
    };
    const drawn = new LineSegments2(keep(new LineSegmentsGeometry().setPositions(points)), line);
    drawn.renderOrder = 2;
    group.add(drawn);
    /* The room's plan, on the floor, as it is in the real picture. */
    const planCopy = keep(new MeshBasicMaterial({ map: planTex, transparent: true, depthWrite: false, toneMapped: false }));
    const floorPlan = new Mesh(plan.geometry, planCopy);
    floorPlan.position.copy(plan.position);
    floorPlan.renderOrder = 1;
    group.add(floorPlan);
    draft = { veilScene, lineScene, veil, line, plan: planCopy };
    tint();
  }

  /* The drafting's two colours are the page's: its ground, and its ink. */
  let paintNow = first;
  function tint() {
    if (!draft) return;
    draft.veil.color.setStyle(paintNow.ground);
    draft.line.color.setStyle(paintNow.ink);
  }

  let width = 1;
  let height = 1;
  let below = false;
  let lastCost = 0;

  function paint(p: Paint) {
    paintNow = p;
    tint();
    const ground = new Color(p.ground);
    (scene.background as Color).copy(ground);
    scene.fog?.color.copy(ground);
    env?.dispose();
    const room = studio(p);
    env = pmrem.fromScene(room, 0.04);
    room.traverse((o) => {
      const m = o as Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material) m.material.dispose();
    });
    scene.environment = env.texture;
    scene.environmentIntensity = p.night ? 0.85 : 0.9;

    /* By night the floor is the page's own iron, lit. By morning the page is the floor. */
    floor.visible = p.night;
    dayFloor.visible = !p.night;
    floorMat.color.setStyle(p.surface);
    wallMat.color.setStyle(p.night ? "#1b1714" : "#d9dcde");
    wallTopMat.color.setStyle(p.ink);
    hereMat.color.setStyle(p.pilot);
    ringMat.color.setStyle(p.pilot);
    shadeMat.opacity = p.night ? 1 : 0.42;
    shadeMat.color.setStyle(p.night ? "#000000" : "#23272c");

    drawFloorPlan(planG, { room: fire.room, origin: fire.origin, span: fire.span, px: PX, stood: fire.wall !== false }, p.ink, p.inkNote, words.name, hand);
    planTex.needsUpdate = true;

    over.color.setStyle(p.night ? "#fff7ee" : "#ffffff");
    over.intensity = (p.night ? 85 : 6) * fire.light.power;
    over.castShadow = p.night;
    fill.color.setStyle(p.night ? p.inkNote : "#ffffff");
    fill.groundColor.setStyle(p.night ? p.ground : "#b9bdc0");
    fill.intensity = p.night ? 0.22 : 1.0;
    sun.color.setStyle("#fff4e6");
    sun.intensity = p.night ? 0 : 2.4;
    sun.visible = !p.night;
    sun.castShadow = !p.night;

    extras.paint(p);
    renderer.shadowMap.needsUpdate = true;
  }

  /** Where the camera is at `t`, between two resting places. It rests at each: the move happens in the middle. */
  function view(t: number): View {
    const v = fire.views;
    const n = v.length;
    if (n === 1) return v[0];
    const tt = clamp(t, 0, n - 1);
    const i = Math.min(n - 2, Math.floor(tt));
    const f = tt - i;
    const g = smooth(clamp((f - 0.12) / 0.76));
    const a = v[Math.max(0, i - 1)];
    const b = v[i];
    const c = v[i + 1];
    const d = v[Math.min(n - 1, i + 2)];
    const eye = [0, 1, 2].map((k) => through(a.eye[k], b.eye[k], c.eye[k], d.eye[k], g)) as XYZ;
    const look = [0, 1, 2].map((k) => lerp(b.look[k], c.look[k], g)) as XYZ;
    return { eye, look, fov: lerp(b.fov, c.fov, g) };
  }

  function draw(t: number) {
    const start = performance.now();
    const v = view(t);
    const aspect = width / height;
    /* On a narrow, tall screen the camera stands further back, so the whole thing still fits across. */
    const back = Math.max(1, (1.3 / aspect) ** 0.9);
    const eye: XYZ = [v.look[0] + (v.eye[0] - v.look[0]) * back, v.look[1] + (v.eye[1] - v.look[1]) * back, v.look[2] + (v.eye[2] - v.look[2]) * back];
    camera.fov = v.fov;
    camera.aspect = aspect;
    if (below) {
      /* Words come up over the foot of the picture: it is lifted, so the thing sits in the part that stays clear. */
      const full = height * 1.34;
      camera.aspect = width / full;
      camera.setViewOffset(width, full, 0, full * 0.5 - height * 0.36, width, height);
    } else camera.clearViewOffset();
    camera.position.copy(at(eye));
    camera.lookAt(v.look[0] * M, v.look[1] * M, v.look[2] * M);
    const dist = camera.position.distanceTo(at(v.look));
    camera.near = Math.max(0.04, dist * 0.06);
    camera.far = dist * 8 + 8;
    camera.updateProjectionMatrix();
    if (scene.fog) {
      scene.fog.near = dist * 1.3 + 0.8;
      scene.fog.far = dist * 3.4 + 4;
    }
    extras.frame?.();
    renderer.render(scene, camera);
    if (draftK > 0 && draft) {
      /* The ground comes off a little ahead of the lines, so the real thing shows through the drawing before the chalk goes. */
      renderer.autoClear = false;
      draft.veil.opacity = smooth(clamp(draftK * 1.15));
      renderer.render(draft.veilScene, veilCam);
      renderer.clearDepth();
      draft.line.opacity = smooth(clamp(draftK * 1.6));
      draft.plan.opacity = draft.line.opacity;
      renderer.render(draft.lineScene, camera);
      renderer.autoClear = true;
    }
    lastCost = performance.now() - start;
  }

  function size(w: number, h: number, under: boolean) {
    width = Math.max(1, w);
    height = Math.max(1, h);
    below = under;
    /* Never more than about two million pixels, and never above twice the screen. */
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2_000_000 / (width * height)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    /* A finer shade on a large screen, a smaller one on a phone. */
    const map = width * height < 500_000 ? 1024 : 2048;
    if (over.shadow.mapSize.x !== map) {
      for (const l of [over, sun]) {
        l.shadow.mapSize.set(map, map);
        l.shadow.map?.dispose();
        l.shadow.map = null;
      }
      renderer.shadowMap.needsUpdate = true;
    }
  }

  paint(first);

  return {
    count: fire.views.length,
    draw,
    size,
    paint,
    draft(k: number) {
      draftK = clamp(k);
      if (draftK > 0 && !draft) makeDraft();
    },
    get cost() {
      return lastCost;
    },
    get triangles() {
      return renderer.info.render.triangles;
    },
    dispose() {
      env?.dispose();
      pmrem.dispose();
      for (const d of disposable) d.dispose();
      renderer.dispose();
    },
  };
}
