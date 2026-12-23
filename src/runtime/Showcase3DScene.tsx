import { MToonMaterialLoaderPlugin } from "@pixiv/three-vrm-materials-mtoon";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { type ComponentRef, Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { ModelPreset, PedestalSpec } from "../config/models";
import { buildNeonStarGeometries, disposeNeonStarGeometries } from "./neonStarPedestal";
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
    lightRef.current.intensity = 1.45 + Math.sin(t * 5.2) * 0.12 + Math.sin(t * 8.7) * 0.06;
  });
  return (
    <pointLight ref={lightRef} position={[0.25, 0.34, 0.28]} intensity={1.45} distance={2.2} decay={2} />
  );
}

function NeonStarPedestal({ spec }: { readonly spec: PedestalSpec }) {
  const geometries = useMemo(() => buildNeonStarGeometries(spec.ringOuter), [spec.ringOuter]);

  useEffect(() => () => disposeNeonStarGeometries(geometries), [geometries]);

  return (
    <group>
      <mesh geometry={geometries.outerGlow}>
        <meshBasicMaterial
          vertexColors
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={geometries.outerCore}>
        <meshBasicMaterial vertexColors toneMapped={false} />
      </mesh>
      <mesh geometry={geometries.innerGlow}>
        <meshBasicMaterial
          vertexColors
          transparent
          opacity={0.32}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={geometries.innerCore}>
        <meshBasicMaterial vertexColors toneMapped={false} />
      </mesh>
    </group>
  );
}

function RotatingModel(args: {
  readonly modelUrl: string;
  readonly pixelArt: boolean;
  readonly animated: boolean;
  readonly onDemand: boolean;
  readonly pedestal: PedestalSpec;
  readonly onBoundsMeasured: (bounds: ModelBoundsSummary) => void;
}) {
  const { modelUrl, pixelArt, animated, onDemand, pedestal, onBoundsMeasured } = args;
  const groupRef = useRef<THREE.Group | null>(null);
  const invalidate = useThree((state) => state.invalidate);
  const gltf = useLoader(GLTFLoader, modelUrl, (loader) => {
    loader.register((parser) => new MToonMaterialLoaderPlugin(parser));
  });

  const prepared = useMemo(() => {
    const clonedScene = gltf.scene.clone(true);
    const mtoonMaterials = configureMeshMaterials(clonedScene, pixelArt);
    const bottomY = pedestal.style === "sift-grass" ? -pedestal.height : -0.02;
    const bounds = measureModelWithPedestal(clonedScene, pedestal.ringOuter, bottomY);
    return { clonedScene, mtoonMaterials, bounds };
  }, [gltf.scene, pixelArt, pedestal]);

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
      <ambientLight intensity={0.76} />
      <directionalLight position={keyPos} intensity={1.48} />
      <directionalLight position={rimPos} intensity={0.45} />
      {preset.hasLanternLight ? <SoulLanternLight animated={animated} /> : null}
      {renderPedestal(preset.pedestal)}
      <Suspense fallback={null}>
        <RotatingModel
          modelUrl={modelUrl}
          pixelArt={preset.pixelArt}
          animated={animated}
          onDemand={onDemand}
          pedestal={preset.pedestal}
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
