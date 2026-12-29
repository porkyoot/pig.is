import { useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const ACNH_PEDESTAL_URL = "/models/acnh_grass_pedestal.glb";

export function AcnhGrassPedestal() {
  const gltf = useLoader(GLTFLoader, ACNH_PEDESTAL_URL);
  const invalidate = useThree((state) => state.invalidate);

  const clonedScene = useMemo(() => {
    const copy = gltf.scene.clone(true);
    copy.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.frustumCulled = false;
      }
    });
    return copy;
  }, [gltf.scene]);

  useEffect(() => {
    invalidate();
  }, [invalidate]);

  return <primitive object={clonedScene} />;
}
