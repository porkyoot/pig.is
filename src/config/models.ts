type ModelId = "etoile5-cutepose" | "etoile-minecraft-lantern";

type ModelPreset = {
  readonly id: ModelId;
  readonly assetPath: string;
  readonly fov: number;
};

export const MODEL_CATALOG: Record<ModelId, ModelPreset> = {
  "etoile5-cutepose": {
    id: "etoile5-cutepose",
    assetPath: "/models/Etoile5_Cutepose.glb",
    fov: 34,
  },
  "etoile-minecraft-lantern": {
    id: "etoile-minecraft-lantern",
    assetPath: "/models/Etoile_Minecraft_Lantern.glb",
    fov: 34,
  },
};

export function getModelPreset(id: ModelId): ModelPreset {
  return MODEL_CATALOG[id];
}
