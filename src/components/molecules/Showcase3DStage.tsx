import { MToonMaterialLoaderPlugin, type MToonMaterial } from "@pixiv/three-vrm-materials-mtoon";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { css } from "../../../styled-system/css";
import { getModelPreset } from "../../config/models";
import { ShapeDecorator } from "../atoms/ShapeDecorator";

type ShowcaseModelId = "etoile5-cutepose" | "etoile-minecraft-lantern";

type Vec3 = { readonly x: number; readonly y: number; readonly z: number };

type ModelSceneConfig = {
  readonly cameraPos: Vec3;
  readonly target: Vec3;
  readonly minDistance: number;
  readonly maxDistance: number;
  readonly keyPos: Vec3;
  readonly rimPos: Vec3;
  readonly hasLanternLight: boolean;
};

const MODEL_SCENE_CONFIG: Record<ShowcaseModelId, ModelSceneConfig> = {
  "etoile5-cutepose": {
    cameraPos: { x: -0.32, y: 0.65, z: 2.1 },
    target: { x: 0, y: 0.36, z: 0 },
    minDistance: 1.0,
    maxDistance: 3.4,
    keyPos: { x: 1.5, y: 2.5, z: 2.5 },
    rimPos: { x: -1.5, y: 1.2, z: -1.5 },
    hasLanternLight: false,
  },
  "etoile-minecraft-lantern": {
    cameraPos: { x: 0.65, y: 0.85, z: 2.55 },
    target: { x: 0, y: 0.48, z: 0 },
    minDistance: 1.2,
    maxDistance: 3.8,
    keyPos: { x: 1.8, y: 2.8, z: 2.6 },
    rimPos: { x: -1.8, y: 1.4, z: -1.6 },
    hasLanternLight: true,
  },
};

const stageRootStyle = css({
  position: "relative",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  width: "full",
  minHeight: "galleryStage",
  borderRadius: "extraLarge",
  overflow: "hidden",
});

const canvasBoxStyle = css({
  position: "relative",
  zIndex: "hotspot",
  width: "full",
  height: "galleryStage",
});

const orbitBaseStyle = css({
  position: "relative",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  marginBlockStart: "-6",
  zIndex: "base",
});

function toVector3(v: Vec3): THREE.Vector3 {
  return new THREE.Vector3(v.x, v.y, v.z);
}

function isMToonMaterial(material: THREE.Material): material is MToonMaterial {
  return "isMToonMaterial" in material;
}

function RotatingModel({ modelUrl, reducedMotion }: { readonly modelUrl: string; readonly reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group | null>(null);
  const gltf = useLoader(GLTFLoader, modelUrl, (loader) => {
    loader.register((parser) => new MToonMaterialLoaderPlugin(parser));
  });

  const mtoonMaterials = useMemo(() => {
    const mats: MToonMaterial[] = [];
    gltf.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.frustumCulled = false;
        const list = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of list) {
          if (mat instanceof THREE.Material && isMToonMaterial(mat)) {
            mats.push(mat);
          }
        }
      }
    });
    return mats;
  }, [gltf.scene]);

  useFrame((state, delta) => {
    for (const mat of mtoonMaterials) {
      mat.update(delta);
    }
    if (!reducedMotion && groupRef.current !== null) {
      groupRef.current.rotation.y += delta * 0.45;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.8) * 0.018 + 0.02;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={gltf.scene} />
    </group>
  );
}

function useReducedMotion(): boolean {
  const ref = useRef(false);
  useEffect(() => {
    if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
      ref.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
  }, []);
  return ref.current;
}

export function Showcase3DStage({
  modelId = "etoile5-cutepose",
  ariaLabel,
  orbitHintLabel,
}: {
  readonly modelId?: ShowcaseModelId;
  readonly ariaLabel: string;
  readonly orbitHintLabel?: string;
}) {
  const preset = getModelPreset(modelId);
  const cfg = MODEL_SCENE_CONFIG[modelId];
  const reducedMotion = useReducedMotion();

  return (
    <div className={`pig-stage-frame ${stageRootStyle}`} role="region" aria-label={ariaLabel}>
      <div className={canvasBoxStyle}>
        <Canvas
          dpr={[1, 2]}
          camera={{ position: toVector3(cfg.cameraPos), fov: preset.fov, near: 0.05, far: 25 }}
          gl={{
            antialias: true,
            alpha: true,
            toneMapping: THREE.NoToneMapping,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
        >
          <ambientLight intensity={0.76} />
          <directionalLight position={toVector3(cfg.keyPos)} intensity={1.48} />
          <directionalLight position={toVector3(cfg.rimPos)} intensity={0.45} />
          {cfg.hasLanternLight && <pointLight position={new THREE.Vector3(0.25, 0.34, 0.28)} intensity={1.45} distance={2.2} decay={2} />}
          <Suspense fallback={null}>
            <RotatingModel modelUrl={preset.assetPath} reducedMotion={reducedMotion} />
          </Suspense>
          <ContactShadows opacity={0.34} scale={1.8} blur={2.2} far={1.5} />
          <OrbitControls
            target={toVector3(cfg.target)}
            enablePan={false}
            minDistance={cfg.minDistance}
            maxDistance={cfg.maxDistance}
            minPolarAngle={Math.PI * 0.15}
            maxPolarAngle={Math.PI * 0.62}
          />
        </Canvas>
      </div>
      <div className={`pig-orbit-oval ${orbitBaseStyle}`} aria-label={orbitHintLabel}>
        <ShapeDecorator name="oval" size="md" tone="surface" className="pig-orbit-oval__shape" />
      </div>
    </div>
  );
}
