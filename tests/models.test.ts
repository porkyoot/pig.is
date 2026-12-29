import { MToonMaterial } from "@pixiv/three-vrm-materials-mtoon";
import * as THREE from "three";
import { describe, expect, test } from "vitest";
import { getModelPreset, MODEL_CATALOG } from "../src/config/models";
import { configureMeshMaterials } from "../src/runtime/threeMaterials";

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

  test("converts ACNH MeshStandardMaterial into soft MToonMaterial", () => {
    const baseMap = new THREE.Texture();
    const normalMap = new THREE.Texture();
    const sourceMat = new THREE.MeshStandardMaterial({
      name: "body::mSkin",
      map: baseMap,
      normalMap,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), sourceMat);
    const root = new THREE.Group();
    root.add(mesh);

    const mtoonMats = configureMeshMaterials(root, { pixelArt: false, shaderMode: "acnh" });

    expect(mtoonMats).toHaveLength(1);
    expect(mesh.material).toBeInstanceOf(MToonMaterial);
    expect(mesh.frustumCulled).toBe(false);
    const converted = mtoonMats[0] as MToonMaterial;
    expect(converted.name).toBe("body::mSkin");
    expect(converted.map).toBe(baseMap);
    expect(converted.shadeMultiplyTexture).toBe(baseMap);
    expect(converted.normalMap).toBe(normalMap);
    expect(converted.alphaTest).toBe(0.5);
    expect(converted.side).toBe(THREE.DoubleSide);
    expect(converted.shadingToonyFactor).toBeLessThan(0.5);
    expect(converted.giEqualizationFactor).toBeGreaterThan(0.5);
    expect(sourceMat.type).toBe("MeshStandardMaterial");
  });
});
