export type SkySphereCamera = {
  readonly yaw: number;
  readonly pitch: number;
  readonly fovDeg: number;
};

export type SkySpherePlacement = {
  readonly id: string;
  readonly raRad: number;
  readonly decRad: number;
  readonly scale: number;
  readonly inGalaxy: boolean;
};

type ProjectedSpherePoint = {
  readonly x: number;
  readonly y: number;
  readonly depth: number;
  readonly scale: number;
  readonly visible: boolean;
};

const MIN_SPHERE_FOV = 38;
const MAX_SPHERE_FOV = 96;
export const DEFAULT_SPHERE_CAMERA: SkySphereCamera = {
  yaw: 0,
  pitch: 0.08,
  fovDeg: 68,
};

export const SKY_SPHERE_PLACEMENTS: readonly SkySpherePlacement[] = [
  { id: "belly-star", raRad: 0.0, decRad: 0.14, scale: 1.28, inGalaxy: true },
  { id: "constellations-right-arm", raRad: 0.92, decRad: 0.34, scale: 1.0, inGalaxy: false },
  { id: "constellations-left-arm", raRad: -0.92, decRad: 0.34, scale: 1.0, inGalaxy: false },
  { id: "constellations-right-hip", raRad: 1.88, decRad: -0.18, scale: 1.0, inGalaxy: false },
  { id: "constellations-left-hip", raRad: -1.88, decRad: -0.18, scale: 1.0, inGalaxy: false },
  { id: "constellations-ears", raRad: 2.85, decRad: 0.36, scale: 1.02, inGalaxy: false },
  { id: "constellations-wings", raRad: -2.85, decRad: -0.34, scale: 1.1, inGalaxy: false },
];

export function clampSphereFov(fovDeg: number): number {
  return Math.max(MIN_SPHERE_FOV, Math.min(MAX_SPHERE_FOV, fovDeg));
}

export function clampSpherePitch(pitch: number): number {
  const limit = Math.PI * 0.44;
  return Math.max(-limit, Math.min(limit, pitch));
}

export function projectSpherePoint(args: {
  readonly raRad: number;
  readonly decRad: number;
  readonly camera: SkySphereCamera;
  readonly width: number;
  readonly height: number;
}): ProjectedSpherePoint {
  const { raRad, decRad, camera, width, height } = args;
  const cosDec = Math.cos(decRad);
  const wx = cosDec * Math.sin(raRad);
  const wy = Math.sin(decRad);
  const wz = cosDec * Math.cos(raRad);

  const cosY = Math.cos(camera.yaw);
  const sinY = Math.sin(camera.yaw);
  const rx = wx * cosY - wz * sinY;
  const rz0 = wx * sinY + wz * cosY;

  const cosP = Math.cos(camera.pitch);
  const sinP = Math.sin(camera.pitch);
  const ry = wy * cosP - rz0 * sinP;
  const rz = wy * sinP + rz0 * cosP;

  if (rz <= 0.14) {
    return { x: -9999, y: -9999, depth: rz, scale: 0, visible: false };
  }

  const focal = (Math.min(width, height) * 0.5) / Math.tan(((camera.fovDeg * Math.PI) / 180) * 0.5);
  const scale = focal / rz;
  return {
    x: width * 0.5 + rx * scale,
    y: height * 0.5 - ry * scale,
    depth: rz,
    scale,
    visible: true,
  };
}
