import { MToonMaterial } from "@pixiv/three-vrm-materials-mtoon";
import * as THREE from "three";
import type { Vec3Spec } from "../config/models";
import { ACNH_SHADER_PALETTE } from "../tokens/acnhShaderPalette";

const ACNH_NORMAL_SCALE = 0.45;

type MaterialConfigOptions = {
  readonly pixelArt: boolean;
  readonly shaderMode?: "default" | "acnh";
};

export function toVec3(spec: Vec3Spec): THREE.Vector3 {
  return new THREE.Vector3(spec.x, spec.y, spec.z);
}

function isMToonMaterial(material: THREE.Material): material is MToonMaterial {
  return "isMToonMaterial" in material;
}

function buildAcnhToonMaterial(src: THREE.MeshStandardMaterial): MToonMaterial {
  const baseColor = src.color.clone().multiply(new THREE.Color(ACNH_SHADER_PALETTE.baseTint));
  const mat = new MToonMaterial({
    color: baseColor,
    shadeColorFactor: new THREE.Color(ACNH_SHADER_PALETTE.shadeColor),
    shadingToonyFactor: 0.24,
    shadingShiftFactor: 0.02,
    giEqualizationFactor: 0.85,
    parametricRimColorFactor: new THREE.Color(ACNH_SHADER_PALETTE.rimColor),
    parametricRimFresnelPowerFactor: 3.4,
    parametricRimLiftFactor: 0.08,
    rimLightingMixFactor: 0.65,
    side: src.side,
    alphaTest: src.alphaTest,
    transparent: src.transparent,
    opacity: src.opacity,
    depthWrite: src.depthWrite,
    ...(src.map !== null ? { map: src.map, shadeMultiplyTexture: src.map } : {}),
    ...(src.normalMap !== null
      ? {
          normalMap: src.normalMap,
          normalScale: new THREE.Vector2(ACNH_NORMAL_SCALE, ACNH_NORMAL_SCALE),
        }
      : {}),
  });
  mat.name = src.name;
  return mat;
}

function applyPixelArtFilter(mat: THREE.Material): void {
  const textured = mat as THREE.Material & { map?: THREE.Texture | null };
  if (textured.map) {
    textured.map.magFilter = THREE.NearestFilter;
    textured.map.minFilter = THREE.NearestFilter;
    textured.map.generateMipmaps = false;
    textured.map.needsUpdate = true;
  }
}

function convertMeshMaterial(
  mat: THREE.Material,
  options: MaterialConfigOptions,
  mats: MToonMaterial[],
): THREE.Material {
  if (options.pixelArt) {
    applyPixelArtFilter(mat);
  }
  if (options.shaderMode === "acnh" && mat instanceof THREE.MeshStandardMaterial) {
    const toon = buildAcnhToonMaterial(mat);
    mats.push(toon);
    return toon;
  }
  if (isMToonMaterial(mat)) {
    mats.push(mat);
  }
  return mat;
}

export function configureMeshMaterials(
  sceneCopy: THREE.Object3D,
  options: MaterialConfigOptions,
): readonly MToonMaterial[] {
  const mats: MToonMaterial[] = [];
  sceneCopy.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) {
      return;
    }
    obj.frustumCulled = false;
    const isArray = Array.isArray(obj.material);
    const list: readonly THREE.Material[] = isArray ? obj.material : [obj.material];
    const nextList = list.map((mat: THREE.Material) => convertMeshMaterial(mat, options, mats));
    if (options.shaderMode === "acnh") {
      obj.material = isArray ? nextList : nextList[0];
    }
  });
  return mats;
}
