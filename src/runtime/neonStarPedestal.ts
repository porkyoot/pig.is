import * as THREE from "three";
import { NEON_STAR_PEDESTAL_PALETTE } from "../tokens/neonPedestalPalette";

type NeonStarGeometries = {
  readonly outerCore: THREE.TubeGeometry;
  readonly outerGlow: THREE.TubeGeometry;
  readonly innerCore: THREE.TubeGeometry;
  readonly innerGlow: THREE.TubeGeometry;
};

function createRoundedStarCurve(outerR: number, innerR: number, yOffset: number): THREE.CatmullRomCurve3 {
  const starPoints = 5;
  const total = starPoints * 2;
  const vertices: THREE.Vector3[] = [];
  for (let i = 0; i < total; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / starPoints;
    const radius = i % 2 === 0 ? outerR : innerR;
    vertices.push(new THREE.Vector3(Math.cos(angle) * radius, yOffset, Math.sin(angle) * radius));
  }
  const smoothed: THREE.Vector3[] = [];
  for (let i = 0; i < total; i += 1) {
    const prev = vertices[(i - 1 + total) % total];
    const curr = vertices[i];
    const next = vertices[(i + 1) % total];
    if (prev !== undefined && curr !== undefined && next !== undefined) {
      smoothed.push(curr.clone().lerp(prev, 0.2));
      smoothed.push(curr.clone().lerp(next, 0.2));
    }
  }
  return new THREE.CatmullRomCurve3(smoothed, true, "centripetal", 0.5);
}

function applyCyanToPinkVertexColors(geometry: THREE.BufferGeometry, spanX: number): void {
  const positions = geometry.getAttribute("position");
  const cyan = new THREE.Color(NEON_STAR_PEDESTAL_PALETTE.cyanHex);
  const lavender = new THREE.Color(NEON_STAR_PEDESTAL_PALETTE.lavenderHex);
  const pink = new THREE.Color(NEON_STAR_PEDESTAL_PALETTE.pinkHex);
  const temp = new THREE.Color();
  const colors = new Float32Array(positions.count * 3);

  for (let i = 0; i < positions.count; i += 1) {
    const t = Math.min(Math.max((positions.getX(i) / spanX + 1) * 0.5, 0), 1);
    if (t < 0.5) {
      temp.copy(cyan).lerp(lavender, t * 2);
    } else {
      temp.copy(lavender).lerp(pink, (t - 0.5) * 2);
    }
    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

export function buildNeonStarGeometries(outerRadius: number): NeonStarGeometries {
  const outerCurve = createRoundedStarCurve(outerRadius, outerRadius * 0.54, 0.012);
  const innerCurve = createRoundedStarCurve(outerRadius * 0.8, outerRadius * 0.43, 0.008);

  const outerCore = new THREE.TubeGeometry(outerCurve, 140, 0.011, 12, true);
  const outerGlow = new THREE.TubeGeometry(outerCurve, 140, 0.032, 12, true);
  const innerCore = new THREE.TubeGeometry(innerCurve, 120, 0.008, 10, true);
  const innerGlow = new THREE.TubeGeometry(innerCurve, 120, 0.024, 10, true);

  for (const geo of [outerCore, outerGlow, innerCore, innerGlow]) {
    applyCyanToPinkVertexColors(geo, outerRadius);
  }

  return { outerCore, outerGlow, innerCore, innerGlow };
}

export function disposeNeonStarGeometries(geos: NeonStarGeometries): void {
  geos.outerCore.dispose();
  geos.outerGlow.dispose();
  geos.innerCore.dispose();
  geos.innerGlow.dispose();
}
