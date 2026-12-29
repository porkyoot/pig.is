import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type * as THREE from "three";
import type { ModelPreset } from "../config/models";
import { ACNH_SHADER_PALETTE } from "../tokens/acnhShaderPalette";
import { NEON_STAR_PEDESTAL_PALETTE } from "../tokens/neonPedestalPalette";
import { toVec3 } from "./threeMaterials";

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

export function StageLights({
  preset,
  animated,
}: {
  readonly preset: ModelPreset;
  readonly animated: boolean;
}) {
  const keyPos = useMemo(() => toVec3(preset.keyPos), [preset.keyPos]);
  const rimPos = useMemo(() => toVec3(preset.rimPos), [preset.rimPos]);
  const isAcnh = preset.pedestal.style === "acnh-grass";

  return (
    <>
      <ambientLight
        intensity={preset.lighting.ambient}
        color={isAcnh ? ACNH_SHADER_PALETTE.ambientHex : ACNH_SHADER_PALETTE.neutralWhiteHex}
      />
      {isAcnh ? (
        <hemisphereLight args={[ACNH_SHADER_PALETTE.hemiSkyHex, ACNH_SHADER_PALETTE.hemiGroundHex, 0.62]} />
      ) : null}
      <directionalLight
        position={keyPos}
        intensity={preset.lighting.key}
        color={isAcnh ? ACNH_SHADER_PALETTE.keyLightHex : ACNH_SHADER_PALETTE.neutralWhiteHex}
      />
      <directionalLight
        position={rimPos}
        intensity={preset.lighting.rim}
        color={isAcnh ? ACNH_SHADER_PALETTE.rimLightHex : ACNH_SHADER_PALETTE.neutralWhiteHex}
      />
      {preset.hasLanternLight ? <SoulLanternLight animated={animated} /> : null}
    </>
  );
}
