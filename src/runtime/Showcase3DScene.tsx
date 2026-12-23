import { MToonMaterialLoaderPlugin } from "@pixiv/three-vrm-materials-mtoon";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { type ComponentRef, Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { ModelPreset, PedestalSpec } from "../config/models";
import { buildNeonStarGeometries, disposeNeonStarGeometries } from "./neonStarPedestal";
import { computeFittedCamera, type ModelBoundsSummary, measureModelWithPedestal } from "./threeCameraFit";
import { configureMeshMaterials, toVec3 } from "./threeMaterials";

type OrbitControlsHandle = ComponentRef<typeof OrbitControls>;

function SoulLanternLight({ paused }: { readonly paused: boolean }) {
  const lightRef = useRef<THREE.PointLight | null>(null);
  useFrame((state) => {
    if (lightRef.current === null || paused) {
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
  readonly paused: boolean;
  readonly pedestalOuter: number;
  readonly onBoundsMeasured: (bounds: ModelBoundsSummary) => void;
}) {
  const { modelUrl, pixelArt, paused, pedestalOuter, onBoundsMeasured } = args;
  const groupRef = useRef<THREE.Group | null>(null);
  const gltf = useLoader(GLTFLoader, modelUrl, (loader) => {
    loader.register((parser) => new MToonMaterialLoaderPlugin(parser));
  });

  const prepared = useMemo(() => {
    const clonedScene = gltf.scene.clone(true);
    const mtoonMaterials = configureMeshMaterials(clonedScene, pixelArt);
    const bounds = measureModelWithPedestal(clonedScene, pedestalOuter);
    return { clonedScene, mtoonMaterials, bounds };
  }, [gltf.scene, pixelArt, pedestalOuter]);

  useEffect(() => {
    onBoundsMeasured(prepared.bounds);
  }, [prepared.bounds, onBoundsMeasured]);

  useFrame((state, delta) => {
    for (const mat of prepared.mtoonMaterials) {
      mat.update(delta);
    }
    if (groupRef.current === null || paused) {
      return;
    }
    groupRef.current.rotation.y += delta * 0.42;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.8) * 0.014 + 0.016;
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

function DynamicCameraRig({
  preset,
  bounds,
}: {
  readonly preset: ModelPreset;
  readonly bounds: ModelBoundsSummary | null;
}) {
  const controlsRef = useRef<OrbitControlsHandle | null>(null);
  const camera = useThree((state) => state.camera);
  const viewport = useThree((state) => state.size);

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
    camera.position.set(fitted.position.x, fitted.position.y, fitted.position.z);
    camera.updateProjectionMatrix();
    if (controlsRef.current !== null) {
      controlsRef.current.target.set(fitted.target.x, fitted.target.y, fitted.target.z);
      controlsRef.current.update();
    }
  }, [camera, fitted]);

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
    />
  );
}

export function Showcase3DScene({
  preset,
  paused,
}: {
  readonly preset: ModelPreset;
  readonly paused: boolean;
}) {
  const [bounds, setBounds] = useState<ModelBoundsSummary | null>(null);
  const keyPos = useMemo(() => toVec3(preset.keyPos), [preset.keyPos]);
  const rimPos = useMemo(() => toVec3(preset.rimPos), [preset.rimPos]);

  return (
    <>
      <ambientLight intensity={0.76} />
      <directionalLight position={keyPos} intensity={1.48} />
      <directionalLight position={rimPos} intensity={0.45} />
      {preset.hasLanternLight ? <SoulLanternLight paused={paused} /> : null}
      <NeonStarPedestal spec={preset.pedestal} />
      <Suspense fallback={null}>
        <RotatingModel
          modelUrl={preset.assetPath}
          pixelArt={preset.pixelArt}
          paused={paused}
          pedestalOuter={preset.pedestal.ringOuter}
          onBoundsMeasured={setBounds}
        />
      </Suspense>
      <ContactShadows opacity={0.35} scale={1.6} blur={2.1} far={1.4} />
      <DynamicCameraRig preset={preset} bounds={bounds} />
    </>
  );
}
