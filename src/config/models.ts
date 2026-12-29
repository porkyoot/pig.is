export type ModelId = "etoile5-cutepose" | "etoile5-tpose" | "etoile-minecraft-lantern" | "etoile-acnh";

export type Vec3Spec = {
  readonly x: number;
  readonly y: number;
  readonly z: number;
};

type PedestalStyle = "neon-star" | "sift-grass" | "acnh-grass";

export type PedestalSpec = {
  readonly style: PedestalStyle;
  readonly topRadius: number;
  readonly bottomRadius: number;
  readonly height: number;
  readonly ringInner: number;
  readonly ringOuter: number;
};

type LightingSpec = {
  readonly ambient: number;
  readonly key: number;
  readonly rim: number;
};

export type ModelPreset = {
  readonly id: ModelId;
  readonly assetPath: string;
  readonly modelScale: number;
  readonly fov: number;
  readonly cameraPos: Vec3Spec;
  readonly target: Vec3Spec;
  readonly minDistance: number;
  readonly maxDistance: number;
  readonly keyPos: Vec3Spec;
  readonly rimPos: Vec3Spec;
  readonly lighting: LightingSpec;
  readonly pixelArt: boolean;
  readonly hasLanternLight: boolean;
  readonly pedestal: PedestalSpec;
};

export const MODEL_CATALOG: Record<ModelId, ModelPreset> = {
  "etoile5-cutepose": {
    id: "etoile5-cutepose",
    assetPath: "/models/Etoile5_Cutepose.glb",
    modelScale: 1,
    fov: 34,
    cameraPos: { x: -0.28, y: 0.56, z: 1.85 },
    target: { x: 0, y: 0.35, z: 0 },
    minDistance: 0.85,
    maxDistance: 3.0,
    keyPos: { x: 1.5, y: 2.5, z: 2.5 },
    rimPos: { x: -1.5, y: 1.2, z: -1.5 },
    lighting: { ambient: 0.76, key: 1.48, rim: 0.45 },
    pixelArt: false,
    hasLanternLight: false,
    pedestal: {
      style: "neon-star",
      topRadius: 0.38,
      bottomRadius: 0.42,
      height: 0.05,
      ringInner: 0.34,
      ringOuter: 0.365,
    },
  },
  "etoile5-tpose": {
    id: "etoile5-tpose",
    assetPath: "/models/Etoile5_TPose.glb",
    modelScale: 1,
    fov: 34,
    cameraPos: { x: 0, y: 0.62, z: 1.72 },
    target: { x: 0, y: 0.3, z: 0 },
    minDistance: 0.85,
    maxDistance: 3.0,
    keyPos: { x: 1.6, y: 2.6, z: 2.6 },
    rimPos: { x: -1.6, y: 1.3, z: -1.6 },
    lighting: { ambient: 0.76, key: 1.48, rim: 0.45 },
    pixelArt: false,
    hasLanternLight: false,
    pedestal: {
      style: "neon-star",
      topRadius: 0.54,
      bottomRadius: 0.6,
      height: 0.04,
      ringInner: 0.44,
      ringOuter: 0.56,
    },
  },
  "etoile-minecraft-lantern": {
    id: "etoile-minecraft-lantern",
    assetPath: "/models/Etoile_Minecraft_Lantern.glb",
    modelScale: 1,
    fov: 34,
    cameraPos: { x: 0.58, y: 0.76, z: 2.25 },
    target: { x: 0, y: 0.5, z: 0 },
    minDistance: 1.05,
    maxDistance: 3.4,
    keyPos: { x: 1.5, y: 2.5, z: 2.5 },
    rimPos: { x: -1.5, y: 1.2, z: -1.5 },
    lighting: { ambient: 0.76, key: 1.35, rim: 0.42 },
    pixelArt: true,
    hasLanternLight: true,
    pedestal: {
      style: "sift-grass",
      topRadius: 0.25,
      bottomRadius: 0.25,
      height: 0.5,
      ringInner: 0.22,
      ringOuter: 0.25,
    },
  },
  "etoile-acnh": {
    id: "etoile-acnh",
    assetPath: "/models/Etoile_ACNH.glb",
    modelScale: 0.06,
    fov: 34,
    cameraPos: { x: 0.45, y: 0.92, z: 2.15 },
    target: { x: 0, y: 0.36, z: 0 },
    minDistance: 0.95,
    maxDistance: 3.4,
    keyPos: { x: 1.6, y: 2.8, z: 2.4 },
    rimPos: { x: -1.6, y: 1.4, z: -1.6 },
    lighting: { ambient: 0.86, key: 1.35, rim: 0.45 },
    pixelArt: false,
    hasLanternLight: false,
    pedestal: {
      style: "acnh-grass",
      topRadius: 0.41,
      bottomRadius: 0.41,
      height: 0.48,
      ringInner: 0.36,
      ringOuter: 0.42,
    },
  },
};

export function getModelPreset(id: ModelId): ModelPreset {
  return MODEL_CATALOG[id];
}
