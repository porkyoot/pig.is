import type { MToonMaterial } from "@pixiv/three-vrm-materials-mtoon";
import * as THREE from "three";
import type { Vec3Spec } from "../config/models";

export function toVec3(spec: Vec3Spec): THREE.Vector3 {
  return new THREE.Vector3(spec.x, spec.y, spec.z);
}

function isMToonMaterial(material: THREE.Material): material is MToonMaterial {
  return "isMToonMaterial" in material;
}

export function configureMeshMaterials(
  sceneCopy: THREE.Object3D,
  pixelArt: boolean,
): readonly MToonMaterial[] {
  const mats: MToonMaterial[] = [];
  sceneCopy.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) {
      return;
    }
    obj.frustumCulled = false;
    const list = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of list) {
      if (!(mat instanceof THREE.Material)) {
        continue;
      }
      const textured = mat as THREE.Material & { map?: THREE.Texture | null };
      if (pixelArt && textured.map) {
        textured.map.magFilter = THREE.NearestFilter;
        textured.map.minFilter = THREE.NearestFilter;
        textured.map.generateMipmaps = false;
        textured.map.needsUpdate = true;
      }
      if (isMToonMaterial(mat)) {
        mats.push(mat);
      }
    }
  });
  return mats;
}
