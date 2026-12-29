import { describe, expect, test } from "vitest";
import { getModelPreset, MODEL_CATALOG } from "../src/config/models";

describe("3D model catalog", () => {
  test("resolves registered GLB presets", () => {
    const cutepose = getModelPreset("etoile5-cutepose");
    const tpose = getModelPreset("etoile5-tpose");
    const lantern = getModelPreset("etoile-minecraft-lantern");
    const acnh = getModelPreset("etoile-acnh");

    expect(cutepose.assetPath).toBe("/models/Etoile5_Cutepose.glb");
    expect(tpose.assetPath).toBe("/models/Etoile5_TPose.glb");
    expect(lantern.assetPath).toBe("/models/Etoile_Minecraft_Lantern.glb");
    expect(acnh.assetPath).toBe("/models/Etoile_ACNH.glb");
    expect(acnh.modelScale).toBeGreaterThan(0);
    expect(acnh.pedestal.style).toBe("acnh-grass");
    expect(Object.keys(MODEL_CATALOG)).toHaveLength(4);
  });
});
