/*
 * The small part of three.js that the walk uses, written out by hand.
 *
 * three ships no type file of its own, and this house adds no package beyond
 * three itself, so the shapes the walk relies on are declared here. Add a
 * line when the walk starts using something new.
 */

declare module "three" {
  export const SRGBColorSpace: string;
  export const AdditiveBlending: number;
  export const NormalBlending: number;

  export class Color {
    constructor(color?: string | number);
    r: number;
    g: number;
    b: number;
    setStyle(style: string): this;
    copy(color: Color): this;
    lerpColors(a: Color, b: Color, alpha: number): this;
    multiplyScalar(s: number): this;
  }

  export class Vector3 {
    constructor(x?: number, y?: number, z?: number);
    x: number;
    y: number;
    z: number;
    set(x: number, y: number, z: number): this;
  }

  export class Euler {
    x: number;
    y: number;
    z: number;
  }

  export class Object3D {
    position: Vector3;
    rotation: Euler;
    scale: Vector3;
    up: Vector3;
    visible: boolean;
    renderOrder: number;
    frustumCulled: boolean;
    add(...objects: Object3D[]): this;
    lookAt(x: number, y: number, z: number): void;
    updateMatrixWorld(force?: boolean): void;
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

  export class BufferAttribute {
    constructor(array: Float32Array, itemSize: number);
    array: Float32Array;
    needsUpdate: boolean;
    /** Set on an interleaved attribute (the lines keep their points this way): the buffer it reads from. */
    data?: { array: Float32Array; needsUpdate: boolean };
  }

  export class BufferGeometry {
    setAttribute(name: string, attribute: BufferAttribute): this;
    getAttribute(name: string): BufferAttribute;
    computeBoundingSphere(): void;
    dispose(): void;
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
    needsUpdate: boolean;
    onBeforeCompile: (shader: Shader) => void;
    dispose(): void;
  }

  export interface BasicParameters {
    color?: Color | string | number;
    map?: Texture | null;
    transparent?: boolean;
    opacity?: number;
    depthWrite?: boolean;
    blending?: number;
    fog?: boolean;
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

  export class Light extends Object3D {
    color: Color;
    intensity: number;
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
    capabilities: { getMaxAnisotropy(): number };
    info: { render: { calls: number; triangles: number } };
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
