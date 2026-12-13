/*
 * The small part of three.js that the walk and the fires use, written out by
 * hand.
 *
 * three ships no type file of its own, and this house adds no package beyond
 * three itself, so the shapes the walk (src/walk) and the real things at the
 * top of a room (src/fires) rely on are declared here. Add a line when either
 * starts using something new.
 */

declare module "three" {
  export const SRGBColorSpace: string;
  export const AdditiveBlending: number;
  export const NormalBlending: number;
  export const ACESFilmicToneMapping: number;
  export const AgXToneMapping: number;
  export const NeutralToneMapping: number;
  export const PCFShadowMap: number;
  export const BackSide: number;
  export const DoubleSide: number;
  export const RepeatWrapping: number;

  export class Color {
    constructor(color?: string | number);
    r: number;
    g: number;
    b: number;
    setStyle(style: string): this;
    copy(color: Color): this;
    lerpColors(a: Color, b: Color, alpha: number): this;
    lerp(color: Color, alpha: number): this;
    multiplyScalar(s: number): this;
  }

  export class Vector2 {
    constructor(x?: number, y?: number);
    x: number;
    y: number;
    set(x: number, y: number): this;
  }

  export class Matrix4 {
    elements: number[];
  }

  export class Vector3 {
    constructor(x?: number, y?: number, z?: number);
    x: number;
    y: number;
    z: number;
    set(x: number, y: number, z: number): this;
    copy(v: Vector3): this;
    distanceTo(v: Vector3): number;
  }

  export class Euler {
    x: number;
    y: number;
    z: number;
    order: string;
    set(x: number, y: number, z: number): this;
  }

  export class Object3D {
    position: Vector3;
    rotation: Euler;
    scale: Vector3;
    up: Vector3;
    visible: boolean;
    renderOrder: number;
    frustumCulled: boolean;
    castShadow: boolean;
    receiveShadow: boolean;
    matrix: Matrix4;
    add(...objects: Object3D[]): this;
    lookAt(x: number, y: number, z: number): void;
    updateMatrix(): void;
    updateMatrixWorld(force?: boolean): void;
    traverse(callback: (object: Object3D) => void): void;
  }

  export class Group extends Object3D {}

  export class Fog {
    constructor(color: Color | string | number, near?: number, far?: number);
    color: Color;
    near: number;
    far: number;
  }

  export class Scene extends Object3D {
    background: Color | null;
    fog: Fog | null;
    environment: Texture | null;
    environmentIntensity: number;
  }

  export class Camera extends Object3D {}

  export class PerspectiveCamera extends Camera {
    constructor(fov?: number, aspect?: number, near?: number, far?: number);
    fov: number;
    aspect: number;
    near: number;
    far: number;
    updateProjectionMatrix(): void;
    setViewOffset(fullWidth: number, fullHeight: number, x: number, y: number, width: number, height: number): void;
    clearViewOffset(): void;
  }

  /* A camera with no depth to its view: the desk's drafting lays the page's ground over the whole picture with it. */
  export class OrthographicCamera extends Camera {
    constructor(left?: number, right?: number, top?: number, bottom?: number, near?: number, far?: number);
  }

  export class BufferAttribute {
    constructor(array: Float32Array, itemSize: number);
    array: Float32Array;
    count: number;
    needsUpdate: boolean;
    /** Set on an interleaved attribute (the lines keep their points this way): the buffer it reads from. */
    data?: { array: Float32Array; needsUpdate: boolean };
  }

  export class BufferGeometry {
    index: BufferAttribute | null;
    attributes: Record<string, BufferAttribute>;
    setAttribute(name: string, attribute: BufferAttribute): this;
    getAttribute(name: string): BufferAttribute;
    deleteAttribute(name: string): this;
    toNonIndexed(): BufferGeometry;
    applyMatrix4(matrix: Matrix4): this;
    translate(x: number, y: number, z: number): this;
    rotateX(angle: number): this;
    rotateY(angle: number): this;
    rotateZ(angle: number): this;
    scale(x: number, y: number, z: number): this;
    clearGroups(): void;
    computeVertexNormals(): void;
    computeBoundingSphere(): void;
    dispose(): void;
  }

  /* The ready-made shapes the fires are turned, bent and pressed from. */
  /* The edges of a shape where its faces meet at more than an angle: the desk's drafting draws these in chalk. */
  export class EdgesGeometry extends BufferGeometry {
    constructor(geometry: BufferGeometry, thresholdAngle?: number);
  }

  export class BoxGeometry extends BufferGeometry {
    constructor(width?: number, height?: number, depth?: number);
  }
  export class PlaneGeometry extends BufferGeometry {
    constructor(width?: number, height?: number);
  }
  export class CircleGeometry extends BufferGeometry {
    constructor(radius?: number, segments?: number);
  }
  export class CylinderGeometry extends BufferGeometry {
    constructor(radiusTop?: number, radiusBottom?: number, height?: number, radialSegments?: number, heightSegments?: number, openEnded?: boolean);
  }
  export class SphereGeometry extends BufferGeometry {
    constructor(radius?: number, widthSegments?: number, heightSegments?: number);
  }
  export class TorusGeometry extends BufferGeometry {
    constructor(radius?: number, tube?: number, radialSegments?: number, tubularSegments?: number, arc?: number);
  }
  export class LatheGeometry extends BufferGeometry {
    constructor(points: Vector2[], segments?: number);
  }
  export class Shape {
    moveTo(x: number, y: number): this;
    lineTo(x: number, y: number): this;
    quadraticCurveTo(cx: number, cy: number, x: number, y: number): this;
    absarc(x: number, y: number, radius: number, start: number, end: number, clockwise?: boolean): this;
    holes: Shape[];
  }
  export interface ExtrudeOptions {
    depth?: number;
    bevelEnabled?: boolean;
    bevelThickness?: number;
    bevelSize?: number;
    bevelSegments?: number;
    curveSegments?: number;
  }
  export class ExtrudeGeometry extends BufferGeometry {
    constructor(shape: Shape, options?: ExtrudeOptions);
  }
  export class CatmullRomCurve3 {
    constructor(points: Vector3[], closed?: boolean, curveType?: string, tension?: number);
  }
  export class TubeGeometry extends BufferGeometry {
    constructor(path: CatmullRomCurve3, tubularSegments?: number, radius?: number, radialSegments?: number, closed?: boolean);
  }

  export interface Shader {
    vertexShader: string;
    fragmentShader: string;
    uniforms: Record<string, { value: unknown }>;
  }

  export class Material {
    transparent: boolean;
    opacity: number;
    depthWrite: boolean;
    depthTest: boolean;
    blending: number;
    fog: boolean;
    toneMapped: boolean;
    polygonOffset: boolean;
    polygonOffsetFactor: number;
    polygonOffsetUnits: number;
    colorWrite: boolean;
    needsUpdate: boolean;
    side: number;
    vertexColors: boolean;
    onBeforeCompile: (shader: Shader) => void;
    dispose(): void;
  }

  export interface BasicParameters {
    color?: Color | string | number;
    map?: Texture | null;
    transparent?: boolean;
    opacity?: number;
    depthWrite?: boolean;
    depthTest?: boolean;
    blending?: number;
    fog?: boolean;
    side?: number;
    vertexColors?: boolean;
    toneMapped?: boolean;
    polygonOffset?: boolean;
    polygonOffsetFactor?: number;
    polygonOffsetUnits?: number;
    colorWrite?: boolean;
  }

  /* A surface that answers light the way a made thing does: how rough it is, and whether it is metal. */
  export interface StandardParameters extends BasicParameters {
    roughness?: number;
    metalness?: number;
    roughnessMap?: Texture | null;
    bumpMap?: Texture | null;
    bumpScale?: number;
    emissive?: Color | string | number;
    emissiveMap?: Texture | null;
    emissiveIntensity?: number;
    envMapIntensity?: number;
    alphaMap?: Texture | null;
    flatShading?: boolean;
  }

  export class MeshStandardMaterial extends Material {
    constructor(parameters?: StandardParameters);
    color: Color;
    map: Texture | null;
    roughness: number;
    metalness: number;
    roughnessMap: Texture | null;
    bumpMap: Texture | null;
    bumpScale: number;
    emissive: Color;
    emissiveMap: Texture | null;
    emissiveIntensity: number;
    envMapIntensity: number;
  }

  /* A floor that shows only the shade that falls on it: the page itself is the floor. */
  export class ShadowMaterial extends Material {
    constructor(parameters?: BasicParameters);
    color: Color;
  }

  export class SpriteMaterial extends Material {
    constructor(parameters?: BasicParameters);
    color: Color;
    map: Texture | null;
  }

  export class Sprite extends Object3D {
    constructor(material: SpriteMaterial);
    material: SpriteMaterial;
  }

  export class MeshBasicMaterial extends Material {
    constructor(parameters?: BasicParameters);
    color: Color;
    map: Texture | null;
  }

  export class MeshLambertMaterial extends Material {
    constructor(parameters?: BasicParameters);
    color: Color;
  }

  export class Mesh extends Object3D {
    constructor(geometry: BufferGeometry, material: Material);
    geometry: BufferGeometry;
    material: Material;
  }

  /* The shade a light throws: how fine its picture is, and how soft its edge. */
  export interface LightShadow {
    mapSize: Vector2;
    bias: number;
    normalBias: number;
    radius: number;
    blurSamples: number;
    camera: { near: number; far: number; left: number; right: number; top: number; bottom: number; updateProjectionMatrix(): void };
    map: { dispose(): void } | null;
  }

  export class Light extends Object3D {
    color: Color;
    intensity: number;
    shadow: LightShadow;
  }

  export class SpotLight extends Light {
    constructor(color?: Color | string | number, intensity?: number, distance?: number, angle?: number, penumbra?: number, decay?: number);
    target: Object3D;
    angle: number;
    penumbra: number;
    distance: number;
  }

  export class PointLight extends Light {
    constructor(color?: Color | string | number, intensity?: number, distance?: number, decay?: number);
    distance: number;
    decay: number;
  }

  export class HemisphereLight extends Light {
    constructor(sky?: Color | string | number, ground?: Color | string | number, intensity?: number);
    groundColor: Color;
  }

  export class DirectionalLight extends Light {
    constructor(color?: Color | string | number, intensity?: number);
    target: Object3D;
  }

  export class Texture {
    colorSpace: string;
    anisotropy: number;
    needsUpdate: boolean;
    wrapS: number;
    wrapT: number;
    repeat: Vector2;
    dispose(): void;
  }

  export class WebGLRenderTarget {
    texture: Texture;
    dispose(): void;
  }

  /* Turns a small room built in code into the soft light that metal and enamel reflect. */
  export class PMREMGenerator {
    constructor(renderer: WebGLRenderer);
    fromScene(scene: Scene, sigma?: number, near?: number, far?: number): WebGLRenderTarget;
    dispose(): void;
  }

  export class CanvasTexture extends Texture {
    constructor(canvas: HTMLCanvasElement);
  }

  export interface RendererParameters {
    canvas: HTMLCanvasElement;
    antialias?: boolean;
    alpha?: boolean;
    powerPreference?: "default" | "high-performance" | "low-power";
    failIfMajorPerformanceCaveat?: boolean;
  }

  export class WebGLRenderer {
    constructor(parameters: RendererParameters);
    outputColorSpace: string;
    toneMapping: number;
    toneMappingExposure: number;
    shadowMap: { enabled: boolean; type: number; needsUpdate: boolean; autoUpdate: boolean };
    capabilities: { getMaxAnisotropy(): number };
    info: { render: { calls: number; triangles: number } };
    autoClear: boolean;
    clearDepth(): void;
    setPixelRatio(ratio: number): void;
    setSize(width: number, height: number, updateStyle?: boolean): void;
    render(scene: Scene, camera: Camera): void;
    dispose(): void;
  }
}

declare module "three/addons/lines/LineSegmentsGeometry.js" {
  import { BufferGeometry } from "three";
  export class LineSegmentsGeometry extends BufferGeometry {
    setPositions(array: Float32Array | number[]): this;
  }
}

declare module "three/addons/lines/LineMaterial.js" {
  import { Color, Material } from "three";
  export interface LineParameters {
    color?: Color | string | number;
    linewidth?: number;
    transparent?: boolean;
    opacity?: number;
    dashed?: boolean;
    dashSize?: number;
    gapSize?: number;
    worldUnits?: boolean;
    depthWrite?: boolean;
    fog?: boolean;
  }
  export class LineMaterial extends Material {
    constructor(parameters?: LineParameters);
    color: Color;
    linewidth: number;
    dashed: boolean;
    dashSize: number;
    gapSize: number;
  }
}

declare module "three/addons/lines/LineSegments2.js" {
  import { Mesh } from "three";
  import type { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
  import type { LineMaterial } from "three/addons/lines/LineMaterial.js";
  export class LineSegments2 extends Mesh {
    constructor(geometry: LineSegmentsGeometry, material: LineMaterial);
    computeLineDistances(): this;
  }
}

declare module "three/addons/utils/BufferGeometryUtils.js" {
  import { BufferGeometry } from "three";
  export function mergeGeometries(geometries: BufferGeometry[], useGroups?: boolean): BufferGeometry | null;
}
