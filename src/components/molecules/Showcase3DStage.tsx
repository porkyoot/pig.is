import { MToonMaterialLoaderPlugin } from "@pixiv/three-vrm-materials-mtoon";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Suspense, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { css } from "../../../styled-system/css";
import { getModelPreset, type ModelId, type ModelPreset, type PedestalSpec } from "../../config/models";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { configureMeshMaterials, toVec3 } from "../../runtime/threeMaterials";
import { SegmentedChoice } from "../atoms/SegmentedChoice";

type SwitcherCopy = {
  readonly tabsAria: string;
  readonly vrchatLabel: string;
  readonly minecraftLabel: string;
};

const stageRootStyle = css({
  position: "relative",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  gap: "2",
  width: "full",
  minHeight: "galleryStage",
  padding: "3",
  borderRadius: "extraLarge",
  overflow: "hidden",
});

const toolbarStyle = css({
  position: "relative",
  zIndex: "hotspotActive",
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
});

const canvasBoxStyle = css({
  position: "relative",
  zIndex: "hotspot",
  width: "full",
  height: "galleryStage",
});

const hintStyle = css({
  margin: "0",
  textAlign: "center",
  textStyle: "label",
  color: "onSurfaceVariant",
});

function SoulLanternLight({ reducedMotion }: { readonly reducedMotion: boolean }) {
  const lightRef = useRef<THREE.PointLight | null>(null);
  useFrame((state) => {
    if (lightRef.current === null || reducedMotion) {
      return;
    }
    const t = state.clock.elapsedTime;
    lightRef.current.intensity = 1.45 + Math.sin(t * 5.2) * 0.12 + Math.sin(t * 8.7) * 0.06;
  });
  return (
    <pointLight ref={lightRef} position={[0.25, 0.34, 0.28]} intensity={1.45} distance={2.2} decay={2} />
  );
}

function PedestalDisc({ spec }: { readonly spec: PedestalSpec }) {
  return (
    <group>
      <mesh position={[0, -spec.height / 2, 0]}>
        <cylinderGeometry args={[spec.topRadius, spec.bottomRadius, spec.height, 48]} />
        <meshStandardMaterial roughness={0.6} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[spec.ringInner, spec.ringOuter, 48]} />
        <meshBasicMaterial side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function RotatingModel({
  modelUrl,
  pixelArt,
  reducedMotion,
}: {
  readonly modelUrl: string;
  readonly pixelArt: boolean;
  readonly reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const gltf = useLoader(GLTFLoader, modelUrl, (loader) => {
    loader.register((parser) => new MToonMaterialLoaderPlugin(parser));
  });

  const prepared = useMemo(() => {
    const clonedScene = gltf.scene.clone(true);
    const mtoonMaterials = configureMeshMaterials(clonedScene, pixelArt);
    return { clonedScene, mtoonMaterials };
  }, [gltf.scene, pixelArt]);

  useFrame((state, delta) => {
    for (const mat of prepared.mtoonMaterials) {
      mat.update(delta);
    }
    if (groupRef.current === null) {
      return;
    }
    if (reducedMotion) {
      groupRef.current.position.y = 0;
      return;
    }
    groupRef.current.rotation.y += delta * 0.42;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.8) * 0.018 + 0.02;
  });

  return (
    <group ref={groupRef}>
      <primitive object={prepared.clonedScene} />
    </group>
  );
}

function StageCanvas({
  preset,
  reducedMotion,
}: {
  readonly preset: ModelPreset;
  readonly reducedMotion: boolean;
}) {
  const camPos = useMemo(() => toVec3(preset.cameraPos), [preset.cameraPos]);
  const keyPos = useMemo(() => toVec3(preset.keyPos), [preset.keyPos]);
  const rimPos = useMemo(() => toVec3(preset.rimPos), [preset.rimPos]);
  const orbitTarget = useMemo(() => toVec3(preset.target), [preset.target]);

  return (
    <div className={canvasBoxStyle}>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: camPos, fov: preset.fov, near: 0.05, far: 25 }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.NoToneMapping,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
      >
        <ambientLight intensity={0.76} />
        <directionalLight position={keyPos} intensity={1.48} />
        <directionalLight position={rimPos} intensity={0.45} />
        {preset.hasLanternLight ? <SoulLanternLight reducedMotion={reducedMotion} /> : null}
        <PedestalDisc spec={preset.pedestal} />
        <Suspense fallback={null}>
          <RotatingModel
            modelUrl={preset.assetPath}
            pixelArt={preset.pixelArt}
            reducedMotion={reducedMotion}
          />
        </Suspense>
        <ContactShadows opacity={0.35} scale={1.6} blur={2.1} far={1.4} />
        <OrbitControls
          target={orbitTarget}
          enablePan={false}
          minDistance={preset.minDistance}
          maxDistance={preset.maxDistance}
          minPolarAngle={Math.PI * 0.15}
          maxPolarAngle={Math.PI * 0.62}
        />
      </Canvas>
    </div>
  );
}

export function Showcase3DStage({
  modelId = "etoile5-cutepose",
  ariaLabel,
  orbitHintLabel,
  switcherCopy,
}: {
  readonly modelId?: ModelId;
  readonly ariaLabel: string;
  readonly orbitHintLabel?: string;
  readonly switcherCopy?: SwitcherCopy;
}) {
  const [activeModel, setActiveModel] = useState<ModelId>(modelId);
  const resolvedId = switcherCopy !== undefined ? activeModel : modelId;
  const preset = getModelPreset(resolvedId);
  const reducedMotion = useReducedMotion();

  return (
    <section className={`pig-stage-frame ${stageRootStyle}`} aria-label={ariaLabel}>
      {switcherCopy !== undefined ? (
        <div className={toolbarStyle}>
          <SegmentedChoice<ModelId>
            ariaLabel={switcherCopy.tabsAria}
            value={resolvedId}
            options={[
              { value: "etoile5-cutepose", label: switcherCopy.vrchatLabel },
              { value: "etoile-minecraft-lantern", label: switcherCopy.minecraftLabel },
            ]}
            onChange={setActiveModel}
          />
        </div>
      ) : null}
      <StageCanvas preset={preset} reducedMotion={reducedMotion} />
      {orbitHintLabel !== undefined ? <p className={hintStyle}>{orbitHintLabel}</p> : null}
    </section>
  );
}
