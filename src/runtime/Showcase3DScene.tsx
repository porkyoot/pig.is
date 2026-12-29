import { MToonMaterialLoaderPlugin } from "@pixiv/three-vrm-materials-mtoon";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { type ComponentRef, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkinnedScene } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { ModelPreset, PedestalSpec } from "../config/models";
import { AcnhGrassPedestal } from "./AcnhGrassPedestal";
import { NeonStarPedestal } from "./NeonStarPedestal";
import { SiftGrassPedestal } from "./SiftGrassPedestal";
import { StageLights } from "./StageLights";
import { computeFittedCamera, type ModelBoundsSummary, measureModelWithPedestal } from "./threeCameraFit";
import { configureMeshMaterials } from "./threeMaterials";

type OrbitControlsHandle = ComponentRef<typeof OrbitControls>;

function resolvePedestalBottomY(preset: ModelPreset): number {
  if (preset.pedestal.style === "sift-grass" || preset.pedestal.style === "acnh-grass") {
    return -preset.pedestal.height;
  }
  return preset.id === "etoile5-cutepose" ? -0.38 : -0.02;
}

function prepareModelScene(sourceScene: THREE.Object3D, preset: ModelPreset) {
  const clonedScene = cloneSkinnedScene(sourceScene);
  clonedScene.scale.setScalar(preset.modelScale);
  const isAcnh = preset.pedestal.style === "acnh-grass";
  const mtoonMaterials = configureMeshMaterials(clonedScene, {
    pixelArt: preset.pixelArt,
    shaderMode: isAcnh ? "acnh" : "default",
  });
  const bounds = measureModelWithPedestal(
    clonedScene,
    preset.pedestal.ringOuter,
    resolvePedestalBottomY(preset),
  );
  return { clonedScene, mtoonMaterials, bounds };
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

  const prepared = useMemo(() => prepareModelScene(gltf.scene, preset), [gltf.scene, preset]);

  useEffect(() => {
    onBoundsMeasured(prepared.bounds);
    invalidate();
  }, [prepared.bounds, onBoundsMeasured, invalidate]);

  useEffect(() => {
    if (animated && onDemand) {
      invalidate();
    }
  }, [animated, onDemand, invalidate]);

  useFrame((_state, delta) => {
    for (const mat of prepared.mtoonMaterials) {
      mat.update(delta);
    }
    if (groupRef.current === null || !animated) {
      return;
    }
    groupRef.current.rotation.y += delta * 0.42;
    if (onDemand) {
      invalidate();
    }
  });

  return (
    <group ref={groupRef}>
      {renderPedestal(preset.pedestal)}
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

  return (
    <>
      <StageLights preset={preset} animated={animated} />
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
