/*
 * The stage a real thing stands on: a dark room (by night) or a steel one
 * (by morning), one soft light from above, the thing's own lights, a floor
 * that fades into the page, and a camera that moves only when the visitor
 * scrolls. Loaded only when the device can take it (see components/Fire.tsx).
 *
 * It draws one picture when asked and never runs a loop of its own. It reads
 * nothing from the visitor and keeps nothing.
 */
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BackSide,
  BoxGeometry,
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
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  SpotLight,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  type Texture,
  type WebGLRenderTarget,
} from "three";
import { DESK, buildDesk } from "./desk";
import { FLOOR, drawDial, drawFloorPlan, drawScreen, hereSpot } from "./drawings";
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
  night: boolean;
  high: boolean;
}

export interface Stage {
  /** How many places the camera rests at. */
  readonly count: number;
  /** Draw with the camera at `t` (0 is the first place). */
  draw(t: number): void;
  size(width: number, height: number, below: boolean): void;
  paint(p: Paint): void;
  readonly cost: number;
  dispose(): void;
}

/** A place the camera rests: where it stands and what it looks at, in centimetres, and how wide it sees. */
export interface View {
  eye: XYZ;
  look: XYZ;
  fov: number;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const M = 0.01;

/** The places the desk's camera rests, in the order of the words beside it. */
export const deskViews: View[] = [
  /* The desk, from the front left, a little above: the whole of it. */
  { eye: [-168, 162, 236], look: [4, 90, -6], fov: 30 },
  /* The three screens. */
  { eye: [-4, 122, 84], look: [2, 106, -16], fov: 38 },
  /* On air: the microphone near, the camera and its light beyond. */
  { eye: [-122, 128, 92], look: [-22, 112, -6], fov: 30 },
  /* The clock on the wall, over the screens. */
  { eye: [46, 146, 74], look: [0, 176, -86], fov: 32 },
  /* From straight above: the plan again. */
  { eye: [0, 560, 52], look: [0, 0, 42], fov: 36 },
];

/** A curve through the places, so the camera turns corners instead of cutting them. */
function through(p0: number, p1: number, p2: number, p3: number, t: number) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

/** A studio, built in code and blurred into light: what the iron and the chrome reflect. */
function studio(p: Paint) {
  const s = new Scene();
  const room = new Mesh(new BoxGeometry(12, 7, 12), new MeshBasicMaterial({ color: p.night ? "#0c0a09" : "#c9cdd0", side: BackSide }));
  room.position.y = 3;
  s.add(room);
  const glow = (w: number, h: number, colour: string, k: number, at: XYZ, turn: XYZ) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(colour).multiplyScalar(k), side: 2 }));
    m.position.set(at[0], at[1], at[2]);
    m.rotation.set(turn[0], turn[1], turn[2]);
    s.add(m);
  };
  /* A broad soft box overhead and in front, a narrow strip to the left, and a low warm strip behind. */
  glow(3.2, 2.2, p.night ? "#fff4e6" : "#ffffff", p.night ? 5 : 3, [-0.6, 4.2, 1.6], [Math.PI / 2, 0, 0]);
  glow(0.5, 2.6, "#fff1df", p.night ? 3 : 2, [-3.4, 1.8, 0.8], [0, Math.PI / 2, 0]);
  glow(3, 0.4, p.flame, p.night ? (p.high ? 2.2 : 1.1) : 0.4, [0, 1.2, -3.6], [0, 0, 0]);
  glow(2, 2, p.night ? "#d7e2ee" : "#ffffff", p.night ? 0.6 : 2.5, [4, 2, 0], [0, -Math.PI / 2, 0]);
  return s;
}

export function build(canvas: HTMLCanvasElement, kind: "desk", words: { name: string }, hand: string, first: Paint): Stage {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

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

  /* ---------- what things are made of ---------- */
  const ironGrain = keep(grain("iron", 1));
  const feltGrain = keep(grain("felt", 1));
  const meshGrain = keep(grain("mesh", 1));
  const std = (o: ConstructorParameters<typeof MeshStandardMaterial>[0]) => keep(new MeshStandardMaterial({ vertexColors: true, ...o }));
  const mats: Record<string, MeshStandardMaterial> = {
    frame: std({ color: "#2b2724", roughness: 0.5, metalness: 0.62, roughnessMap: ironGrain, envMapIntensity: 0.9 }),
    top: std({ color: "#24201d", roughness: 0.42, metalness: 0.5, roughnessMap: ironGrain, envMapIntensity: 0.8 }),
    felt: std({ color: "#3a3531", roughness: 0.97, metalness: 0, bumpMap: feltGrain, bumpScale: 1.2 }),
    plastic: std({ color: "#1c1a19", roughness: 0.4, metalness: 0.08, envMapIntensity: 0.7 }),
    key: std({ color: "#272422", roughness: 0.34, metalness: 0.04, envMapIntensity: 0.6 }),
    chrome: std({ color: "#d4cfc7", roughness: 0.2, metalness: 1, envMapIntensity: 1.2 }),
    rubber: std({ color: "#121110", roughness: 0.72, metalness: 0 }),
    glass: std({ color: "#060608", roughness: 0.04, metalness: 0.3, envMapIntensity: 1.4 }),
    grille: std({ color: "#3c3834", roughness: 0.55, metalness: 0.75, bumpMap: meshGrain, bumpScale: 2 }),
    enamel: std({ color: "#efe9df", roughness: 0.22, metalness: 0, envMapIntensity: 0.9 }),
    rim: std({ color: "#1d1a18", roughness: 0.35, metalness: 0.5 }),
    coffee: std({ color: "#1d130c", roughness: 0.06, metalness: 0, envMapIntensity: 1.3 }),
    cover: std({ color: "#2c2622", roughness: 0.72, metalness: 0, bumpMap: feltGrain, bumpScale: 0.4 }),
    paper: std({ color: "#e8e1d5", roughness: 0.85, metalness: 0 }),
    wood: std({ color: "#b48756", roughness: 0.7, metalness: 0 }),
    fabric: std({ color: "#25221f", roughness: 0.96, metalness: 0, bumpMap: feltGrain, bumpScale: 0.8 }),
    mesh: std({ color: "#1d1b19", roughness: 0.8, metalness: 0.1, bumpMap: meshGrain, bumpScale: 1.5 }),
  };
  for (const [name, t] of [["frame", 5], ["top", 3], ["felt", 2], ["fabric", 2], ["cover", 3]] as const) {
    const m = mats[name];
    const tex = (m.roughnessMap ?? m.bumpMap) as Texture | null;
    if (tex) tex.repeat.set(t, t);
  }

  /* ---------- the thing itself ---------- */
  const thing = new Group();
  thing.scale.set(M, M, M);
  scene.add(thing);
  const desk = buildDesk();
  for (const [name, g] of desk.welded) {
    const mesh = new Mesh(keep(g), mats[name] ?? mats.plastic);
    mesh.castShadow = name !== "felt" && name !== "coffee";
    mesh.receiveShadow = true;
    thing.add(mesh);
  }

  /* The screens: each a drawing in chalk, lit from behind. */
  const screens = desk.screens.map((s) => {
    const [c, g] = drawingBoard(1024, 576);
    const tex = keep(new CanvasTexture(c));
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const m = keep(new MeshStandardMaterial({ color: "#000000", roughness: 0.32, metalness: 0, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 1, envMapIntensity: 0.35 }));
    thing.add(new Mesh(keep(s.geometry), m));
    return { kind: s.kind, g, tex, m };
  });

  /* The button pad's keys and the height display: a faint chalk light of their own. */
  const litMat = keep(new MeshStandardMaterial({ color: "#000", emissive: "#ffffff", emissiveIntensity: 0.4, roughness: 0.5, vertexColors: true }));
  thing.add(new Mesh(keep(desk.lit), litMat));

  /* The key light's face. */
  const faceMat = keep(new MeshBasicMaterial({ color: "#fff3e3" }));
  thing.add(new Mesh(keep(desk.face), faceMat));

  /* The clock's face, and its two hands, set to New York time whenever a picture is drawn. */
  const [dialCanvas, dialG] = drawingBoard(512);
  const dialTex = keep(new CanvasTexture(dialCanvas));
  dialTex.colorSpace = SRGBColorSpace;
  const dialMat = keep(new MeshStandardMaterial({ map: dialTex, roughness: 0.55, metalness: 0 }));
  {
    const uv = desk.dial.getAttribute("uv");
    void uv;
  }
  thing.add(new Mesh(keep(desk.dial), dialMat));
  const handMat = keep(new MeshStandardMaterial({ color: "#1a1715", roughness: 0.4, metalness: 0.5 }));
  const hands = [8.4, 12.6].map((len, i) => {
    const g = keep(new BoxGeometry(i ? 0.55 : 0.95, len + 2.4, 0.3));
    g.translate(0, len / 2 - 1.2, 0);
    const h = new Mesh(g, handMat);
    h.position.set(DESK.clock[0], DESK.clock[1], DESK.clock[2] + 2.1 + i * 0.35);
    h.castShadow = true;
    thing.add(h);
    return h;
  });
  {
    const cap = new Mesh(keep(new BoxGeometry(1.4, 1.4, 0.5)), handMat);
    cap.position.set(DESK.clock[0], DESK.clock[1], DESK.clock[2] + 2.9);
    thing.add(cap);
  }
  const nyTime = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "numeric", hourCycle: "h23" });
  function setClock() {
    const parts = nyTime.formatToParts(new Date());
    const h = Number(parts.find((x) => x.type === "hour")?.value ?? 0);
    const m = Number(parts.find((x) => x.type === "minute")?.value ?? 0);
    hands[0].rotation.z = -((h % 12) + m / 60) * (Math.PI / 6);
    hands[1].rotation.z = -m * (Math.PI / 30);
  }

  /* ---------- the floor, the wall, and the room's plan drawn on the floor ---------- */
  const floorMat = keep(new MeshStandardMaterial({ color: "#000", roughness: 0.92, metalness: 0, roughnessMap: ironGrain }));
  const floor = new Mesh(keep(floorQuad(1600, 1600)), floorMat);
  floor.receiveShadow = true;
  thing.add(floor);
  const wallMat = keep(new MeshStandardMaterial({ color: "#000", roughness: 0.95, metalness: 0 }));
  const wall = new Mesh(keep(new BoxGeometry(900, 260, 8)), wallMat);
  wall.position.set(0, 130, DESK.wall - 4);
  wall.receiveShadow = true;
  thing.add(wall);
  /* The wall's top, in chalk, as every wall in the house is. */
  const wallTopMat = keep(new MeshBasicMaterial({ color: "#fff" }));
  const wallTop = new Mesh(keep(new BoxGeometry(900, 0.6, 8.4)), wallTopMat);
  wallTop.position.set(0, 260.3, DESK.wall - 4);
  thing.add(wallTop);

  const [planCanvas, planG] = drawingBoard((FLOOR.x1 - FLOOR.x0) * FLOOR.px, (FLOOR.z1 - FLOOR.z0) * FLOOR.px);
  const planTex = keep(asTexture(planCanvas, 1, true));
  planTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const planMat = keep(new MeshStandardMaterial({ map: planTex, transparent: true, roughness: 1, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  const plan = new Mesh(keep(floorQuad(FLOOR.x1 - FLOOR.x0, FLOOR.z1 - FLOOR.z0)), planMat);
  plan.position.set((FLOOR.x0 + FLOOR.x1) / 2, 0.08, (FLOOR.z0 + FLOOR.z1) / 2);
  plan.receiveShadow = true;
  thing.add(plan);

  /* "You are here": the pilot's own light, on the floor where the plan puts it. */
  const [hx, hz] = hereSpot();
  const hereMat = keep(new MeshBasicMaterial({ color: "#000" }));
  const ringMat = keep(new MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.55 }));
  const discGeo = (inner: number, outer: number) => {
    const s = 40;
    const pos: number[] = [];
    for (let i = 0; i < s; i += 1) {
      const a0 = (i / s) * Math.PI * 2;
      const a1 = ((i + 1) / s) * Math.PI * 2;
      const p = (r: number, a: number) => [Math.cos(a) * r, 0, Math.sin(a) * r];
      const q = [p(inner, a0), p(outer, a0), p(outer, a1), p(inner, a1)];
      pos.push(...q[0], ...q[2], ...q[1], ...q[0], ...q[3], ...q[2]);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
    return keep(g);
  };
  const here = new Group();
  here.add(new Mesh(discGeo(0, 6.5), hereMat), new Mesh(discGeo(12, 14.5), ringMat));
  here.position.set(hx, 0.3, hz);
  thing.add(here);

  /* ---------- shade under every foot and base ---------- */
  {
    const pos: number[] = [];
    const uv: number[] = [];
    const col: number[] = [];
    for (const [x, y, z, w, d, k] of desk.shades) {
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
    const m = keep(new MeshBasicMaterial({ color: "#000", map: keep(shade()), transparent: true, depthWrite: false, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    thing.add(new Mesh(g, m));
  }

  /* ---------- the small lights: the camera's (the flame), the screen's (the pilot), and the glow behind the screens ---------- */
  const disc = keep(glowDisc());
  const tallyCore = new Mesh(keep(new BoxGeometry(0.62, 0.62, 0.3)), keep(new MeshBasicMaterial({ color: "#000" })));
  tallyCore.position.set(...DESK.tally);
  const tallyGlow = new Sprite(keep(new SpriteMaterial({ map: disc, color: "#000", blending: AdditiveBlending, depthWrite: false, transparent: true })));
  tallyGlow.position.set(DESK.tally[0], DESK.tally[1], DESK.tally[2] + 0.4);
  tallyGlow.scale.set(6, 6, 1);
  const pilotCore = new Mesh(keep(new BoxGeometry(0.5, 0.22, 0.1)), keep(new MeshBasicMaterial({ color: "#000" })));
  pilotCore.position.set(...DESK.pilot);
  const pilotGlow = new Sprite(keep(new SpriteMaterial({ map: disc, color: "#000", blending: AdditiveBlending, depthWrite: false, transparent: true })));
  pilotGlow.position.set(DESK.pilot[0], DESK.pilot[1], DESK.pilot[2] + 0.3);
  pilotGlow.scale.set(2.6, 2.6, 1);
  const biasMat = keep(new MeshBasicMaterial({ map: disc, color: "#000", blending: AdditiveBlending, depthWrite: false, transparent: true }));
  const bias = new Mesh(keep(new PlaneGeometry(300, 150)), biasMat);
  bias.position.set(0, 112, DESK.wall + 0.6);
  thing.add(tallyCore, tallyGlow, pilotCore, pilotGlow, bias);

  /* ---------- light ---------- */
  const at = (p: XYZ) => new Vector3(p[0] * M, p[1] * M, p[2] * M);
  /* One soft light from above and in front: the light a thing is shown in. */
  const over = new SpotLight("#fff", 1, 0, 0.62, 1, 2);
  over.position.copy(at([-70, 300, 190]));
  over.target.position.copy(at([6, 70, -4]));
  over.castShadow = true;
  over.shadow.mapSize.set(1024, 1024);
  over.shadow.bias = -0.0004;
  over.shadow.normalBias = 0.012;
  over.shadow.radius = 5;
  over.shadow.camera.near = 1.2;
  over.shadow.camera.far = 6;
  /* The screens throw their own light forward, over the keyboard. */
  const glowOfScreens = new SpotLight("#fff", 1, 2.6, 1.15, 1, 2);
  glowOfScreens.position.copy(at([0, 108, -12]));
  glowOfScreens.target.position.copy(at([0, 60, 90]));
  /* The key light on its pole, aimed at the chair. */
  const key = new SpotLight("#fff", 1, 4, 0.7, 1, 2);
  key.position.copy(at(DESK.keyLight));
  key.target.position.copy(at(DESK.keyAim));
  /* The flame at the desk: a low warm light behind the screens. */
  const warm = new PointLight("#fff", 1, 1.8, 2);
  warm.position.copy(at([0, 112, -70]));
  const fill = new HemisphereLight("#fff", "#000", 1);
  /* A New York morning comes in from the east. */
  const sun = new DirectionalLight("#fff", 1);
  sun.position.copy(at([380, 300, 160]));
  sun.target.position.copy(at([0, 60, 0]));
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -2.4;
  sun.shadow.camera.right = 2.4;
  sun.shadow.camera.top = 2.4;
  sun.shadow.camera.bottom = -2.4;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 9;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.015;
  sun.shadow.radius = 6;
  scene.add(over, over.target, glowOfScreens, glowOfScreens.target, key, key.target, warm, fill, sun, sun.target);

  let width = 1;
  let height = 1;
  let below = false;
  let lastCost = 0;
  let paintNow = first;

  function paint(p: Paint) {
    paintNow = p;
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

    /* The floor and the wall sit just off the page's own ground, so the stage fades into the page. */
    floorMat.color.copy(new Color(p.night ? p.surface : "#d3d6d8"));
    wallMat.color.copy(new Color(p.night ? "#1a1613" : "#dcdfe1"));
    wallTopMat.color.setStyle(p.ink);
    hereMat.color.setStyle(p.pilot);
    ringMat.color.setStyle(p.pilot);

    const ink = { ground: "#0f0d0c", ink: "#efe9df", soft: "#bfbab1", note: "#9c9790" };
    for (const s of screens) {
      drawScreen(s.g, 1024, 576, s.kind, ink);
      s.tex.needsUpdate = true;
      s.m.emissiveIntensity = p.night ? 1.05 : 0.9;
    }
    litMat.emissiveIntensity = p.night ? 0.55 : 0.3;
    drawDial(dialG, 512, p.night ? "#d9d2c6" : "#efe9df", "#1a1715");
    dialTex.needsUpdate = true;
    drawFloorPlan(planG, p.ink, p.inkNote, words.name, hand);
    planTex.needsUpdate = true;

    (tallyCore.material as MeshBasicMaterial).color.setStyle(p.flame);
    tallyGlow.material.color.setStyle(p.flame);
    tallyGlow.material.opacity = p.night ? 0.95 : 0.5;
    (pilotCore.material as MeshBasicMaterial).color.setStyle(p.pilot);
    pilotGlow.material.color.setStyle(p.pilot);
    pilotGlow.material.opacity = p.night ? 0.8 : 0.3;
    biasMat.color.setStyle(p.flame);
    biasMat.opacity = p.night ? (p.high ? 0.5 : 0.24) : 0.08;

    over.color.setStyle(p.night ? "#fff2e2" : "#ffffff");
    over.intensity = p.night ? 26 : 10;
    glowOfScreens.color.setStyle("#e9eef2");
    glowOfScreens.intensity = p.night ? 2.2 : 0.6;
    key.color.setStyle("#fff0dc");
    key.intensity = p.night ? 4 : 1.5;
    warm.color.setStyle(p.flame);
    warm.intensity = p.night ? (p.high ? 1.4 : 0.6) : 0.1;
    fill.color.setStyle(p.night ? p.inkNote : "#ffffff");
    fill.groundColor.setStyle(p.ground);
    fill.intensity = p.night ? 0.22 : 1.1;
    sun.intensity = p.night ? 0 : 2.6;
    sun.visible = !p.night;
    sun.castShadow = !p.night;
    over.castShadow = p.night;
    sun.color.setStyle("#fff6ea");
    renderer.toneMappingExposure = p.night ? 1.0 : 0.95;
    for (const m of Object.values(mats)) m.envMapIntensity = (m.envMapIntensity || 1) * 1;
    renderer.shadowMap.needsUpdate = true;
  }

  /** Where the camera is at `t`, between two resting places. */
  function view(t: number) {
    const v = deskViews;
    const n = v.length;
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

  /** On a narrow, tall screen the camera stands further back, and the picture is lifted above the words. */
  function draw(t: number) {
    const start = performance.now();
    const v = view(t);
    const aspect = width / height;
    const back = Math.max(1, (1.15 / aspect) ** 0.82);
    const eye: XYZ = [v.look[0] + (v.eye[0] - v.look[0]) * back, v.look[1] + (v.eye[1] - v.look[1]) * back, v.look[2] + (v.eye[2] - v.look[2]) * back];
    camera.fov = v.fov;
    camera.aspect = aspect;
    if (below) {
      const full = height * 1.5;
      camera.aspect = width / full;
      camera.setViewOffset(width, full, 0, full * 0.5 - height * 0.36, width, height);
    } else camera.clearViewOffset();
    camera.position.copy(at(eye));
    camera.lookAt(v.look[0] * M, v.look[1] * M, v.look[2] * M);
    const dist = camera.position.distanceTo(at(v.look));
    camera.near = Math.max(0.05, dist * 0.08);
    camera.far = dist * 8 + 6;
    camera.updateProjectionMatrix();
    if (scene.fog) {
      scene.fog.near = dist * 1.25 + 0.6;
      scene.fog.far = dist * 3.2 + 3;
    }
    setClock();
    void paintNow;
    renderer.render(scene, camera);
    lastCost = performance.now() - start;
  }

  function size(w: number, h: number, under: boolean) {
    width = Math.max(1, w);
    height = Math.max(1, h);
    below = under;
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2_000_000 / (width * height)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    /* A smaller shadow on a small screen. */
    const map = width * height < 500_000 ? 512 : 1024;
    if (over.shadow.mapSize.x !== map) {
      over.shadow.mapSize.set(map, map);
      sun.shadow.mapSize.set(map, map);
      over.shadow.map?.dispose();
      over.shadow.map = null;
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
  }

  void kind;
  paint(first);

  return {
    count: deskViews.length,
    draw,
    size,
    paint,
    get cost() {
      return lastCost;
    },
    dispose() {
      env?.dispose();
      pmrem.dispose();
      for (const d of disposable) d.dispose();
      renderer.dispose();
    },
  };
}
