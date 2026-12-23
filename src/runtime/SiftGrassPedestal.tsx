import { useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { PedestalSpec } from "../config/models";

const SIFT_TEXTURE_URLS = [
  "/textures/sift/sift_grass_side.png",
  "/textures/sift/sift_grass_top.png",
  "/textures/sift/sift_dirt.png",
] as const;

function configurePixelTexture(tex: THREE.Texture): THREE.Texture {
  const cloned = tex.clone();
  cloned.magFilter = THREE.NearestFilter;
  cloned.minFilter = THREE.NearestFilter;
  cloned.generateMipmaps = false;
  cloned.colorSpace = THREE.SRGBColorSpace;
  cloned.needsUpdate = true;
  return cloned;
}

export function SiftGrassPedestal({ spec }: { readonly spec: PedestalSpec }) {
  const loaded = useLoader(THREE.TextureLoader, [...SIFT_TEXTURE_URLS]);
  const invalidate = useThree((state) => state.invalidate);

  const materials = useMemo(() => {
    const rawSide = loaded[0];
    const rawTop = loaded[1];
    const rawDirt = loaded[2];
    if (rawSide === undefined || rawTop === undefined || rawDirt === undefined) {
      return [];
    }
    const sideTex = configurePixelTexture(rawSide);
    const topTex = configurePixelTexture(rawTop);
    const dirtTex = configurePixelTexture(rawDirt);

    const sideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.92, metalness: 0 });
    const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.9, metalness: 0 });
    const dirtMat = new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 0.95, metalness: 0 });

    return [sideMat, sideMat, topMat, dirtMat, sideMat, sideMat];
  }, [loaded]);

  useEffect(() => {
    invalidate();
    return () => {
      const unique = new Set(materials);
      for (const mat of unique) {
        mat.map?.dispose();
        mat.dispose();
      }
    };
  }, [materials, invalidate]);

  const blockSize = spec.topRadius * 2;
  const blockHeight = spec.height;

  return (
    <mesh position={[0, -blockHeight / 2, 0]} material={materials}>
      <boxGeometry args={[blockSize, blockHeight, blockSize]} />
    </mesh>
  );
}
