import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { PedestalSpec } from "../config/models";
import { buildNeonStarGeometries, disposeNeonStarGeometries } from "./neonStarPedestal";

export function NeonStarPedestal({ spec }: { readonly spec: PedestalSpec }) {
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
