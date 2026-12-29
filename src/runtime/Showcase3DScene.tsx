import { MToonMaterialLoaderPlugin } from "@pixiv/three-vrm-materials-mtoon";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { type ComponentRef, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkinnedScene } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { ModelPreset, PedestalSpec } from "../config/models";
import { NEON_STAR_PEDESTAL_PALETTE } from "../tokens/neonPedestalPalette";
import { AcnhGrassPedestal } from "./AcnhGrassPedestal";
import { NeonStarPedestal } from "./NeonStarPedestal";
import { SiftGrassPedestal } from "./SiftGrassPedestal";
import { computeFittedCamera, type ModelBoundsSummary, measureModelWithPedestal } from "./threeCameraFit";
import { configureMeshMaterials, toVec3 } from "./threeMaterials";

type OrbitControlsHandle = ComponentRef<typeof OrbitControls>;

function SoulLanternLight({ animated }: { readonly animated: boolean }) {
  const lightRef = useRef<THREE.PointLight | null>(null);
  useFrame((state) => {
    if (lightRef.current === null || !animated) {
      return;
    }
    const t = state.clock.elapsedTime;
    lightRef.current.intensity = 0.14 + Math.sin(t * 5.2) * 0.015 + Math.sin(t * 8.7) * 0.008;
  });
  return (
    <pointLight
      ref={lightRef}
      color={NEON_STAR_PEDESTAL_PALETTE.cyanHex}
      position={[0.3, 0.34, 0.26]}
      intensity={0.14}
      distance={1.1}
      decay={2}
    />
  );
}

function RotatingModel(args: {
  readonly modelUrl: string;
  readonly preset: ModelPreset;
  readonly animated: boolean;
  readonly onDemand: boolean;
  readonly onBoundsMeasured: (bounds: ModelBoundsSummary) => void;
}) {
  const { modelUrl, preset, animated, onDemand, onBoundsMeasured } = args;
  const groupRef = useRef<THREE.Group | null>(null);
  const invalidate = useThree((state) => state.invalidate);
  const gltf = useLoader(GLTFLoader, modelUrl, (loader) => {
    loader.register((parser) => new MToonMaterialLoaderPlugin(parser));
  });

  const prepared = useMemo(() => {
    const clonedScene = cloneSkinnedScene(gltf.scene);
    clonedScene.scale.setScalar(preset.modelScale);
    const mtoonMaterials = configureMeshMaterials(clonedScene, preset.pixelArt);
    const hasBlockPedestal = preset.pedestal.style === "sift-grass" || preset.pedestal.style === "acnh-grass";
    const bottomY = hasBlockPedestal ? -preset.pedestal.height : -0.02;
    const bounds = measureModelWithPedestal(clonedScene, preset.pedestal.ringOuter, bottomY);
    return { clonedScene, mtoonMaterials, bounds };
  }, [gltf.scene, preset]);

  useEffect(() => {
    onBoundsMeasured(prepared.bounds);
    invalidate();
  }, [prepared.bounds, onBoundsMeasured, invalidate]);

  useEffect(() => {
    if (animated && onDemand) {
      invalidate();
    }
  }, [animated, onDemand, invalidate]);

  useFrame((state, delta) => {
    for (const mat of prepared.mtoonMaterials) {
      mat.update(delta);
    }
    if (groupRef.current === null || !animated) {
      return;
    }
    groupRef.current.rotation.y += delta * 0.42;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.8) * 0.014 + 0.016;
    if (onDemand) {
      invalidate();
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={prepared.clonedScene} />
    </group>
  );
}

function resolveViewDirection(preset: ModelPreset) {
  return {
    x: preset.cameraPos.x - preset.target.x,
    y: preset.cameraPos.y - preset.target.y,
    z: preset.cameraPos.z - preset.target.z,
  };
}

function applyFittedCamera(
  camera: THREE.Camera,
  controls: OrbitControlsHandle | null,
  fitted: ReturnType<typeof computeFittedCamera>,
): void {
  camera.position.set(fitted.position.x, fitted.position.y, fitted.position.z);
  if ("updateProjectionMatrix" in camera && typeof camera.updateProjectionMatrix === "function") {
    camera.updateProjectionMatrix();
  }
  if (controls !== null) {
    controls.target.set(fitted.target.x, fitted.target.y, fitted.target.z);
    controls.update();
  }
}

function DynamicCameraRig({
  preset,
  bounds,
  resetSignal,
}: {
  readonly preset: ModelPreset;
  readonly bounds: ModelBoundsSummary | null;
  readonly resetSignal: number;
}) {
  const controlsRef = useRef<OrbitControlsHandle | null>(null);
  const camera = useThree((state) => state.camera);
  const viewport = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);

  const fitted = useMemo(() => {
    if (bounds === null || viewport.height <= 0) {
      return null;
    }
    return computeFittedCamera(
      bounds,
      viewport.width / viewport.height,
      preset.fov,
      resolveViewDirection(preset),
    );
  }, [bounds, viewport.width, viewport.height, preset]);

  useEffect(() => {
    if (fitted === null) {
      return;
    }
    void resetSignal;
    applyFittedCamera(camera, controlsRef.current, fitted);
    invalidate();
  }, [camera, fitted, resetSignal, invalidate]);

  const target = fitted !== null ? fitted.target : preset.target;
  return (
    <OrbitControls
      ref={controlsRef}
      target={[target.x, target.y, target.z]}
      enablePan={false}
      enableZoom={false}
      minDistance={fitted !== null ? fitted.minDistance : preset.minDistance}
      maxDistance={fitted !== null ? fitted.maxDistance : preset.maxDistance}
      minPolarAngle={Math.PI * 0.15}
      maxPolarAngle={Math.PI * 0.62}
      onChange={() => invalidate()}
    />
  );
}

function renderPedestal(spec: PedestalSpec) {
  if (spec.style === "sift-grass") {
    return (
      <Suspense fallback={null}>
        <SiftGrassPedestal spec={spec} />
      </Suspense>
    );
  }
  if (spec.style === "acnh-grass") {
    return (
      <Suspense fallback={null}>
        <AcnhGrassPedestal />
      </Suspense>
    );
  }
  return <NeonStarPedestal spec={spec} />;
}

export function Showcase3DScene({
  preset,
  modelUrl,
  animated,
  onDemand,
  resetSignal,
}: {
  readonly preset: ModelPreset;
  readonly modelUrl: string;
  readonly animated: boolean;
  readonly onDemand: boolean;
  readonly resetSignal: number;
}) {
  const [bounds, setBounds] = useState<ModelBoundsSummary | null>(null);
  const keyPos = useMemo(() => toVec3(preset.keyPos), [preset.keyPos]);
  const rimPos = useMemo(() => toVec3(preset.rimPos), [preset.rimPos]);

  return (
    <>
      <ambientLight intensity={preset.lighting.ambient} />
      <directionalLight position={keyPos} intensity={preset.lighting.key} />
      <directionalLight position={rimPos} intensity={preset.lighting.rim} />
      {preset.hasLanternLight ? <SoulLanternLight animated={animated} /> : null}
      {renderPedestal(preset.pedestal)}
      <Suspense fallback={null}>
        <RotatingModel
          modelUrl={modelUrl}
          preset={preset}
          animated={animated}
          onDemand={onDemand}
          onBoundsMeasured={setBounds}
        />
      </Suspense>
      <ContactShadows
        position={[0, 0.002, 0]}
        opacity={0.35}
        scale={1.6}
        blur={2.1}
        far={1.4}
        frames={onDemand ? 1 : Number.POSITIVE_INFINITY}
      />
      <DynamicCameraRig preset={preset} bounds={bounds} resetSignal={resetSignal} />
    </>
  );
}
