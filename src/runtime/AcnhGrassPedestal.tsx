import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { configureMeshMaterials } from "./threeMaterials";

const ACNH_PEDESTAL_URL = "/models/acnh_grass_pedestal.glb";

export function AcnhGrassPedestal() {
  const gltf = useLoader(GLTFLoader, ACNH_PEDESTAL_URL);
  const invalidate = useThree((state) => state.invalidate);

  const prepared = useMemo(() => {
    const copy = gltf.scene.clone(true);
    const mtoonMaterials = configureMeshMaterials(copy, {
      pixelArt: false,
      shaderMode: "acnh",
    });
    return { copy, mtoonMaterials };
  }, [gltf.scene]);

  useFrame((_state, delta) => {
    for (const mat of prepared.mtoonMaterials) {
      mat.update(delta);
    }
  });

  useEffect(() => {
    invalidate();
  }, [invalidate]);

  return <primitive object={prepared.copy} />;
}
