import * as THREE from "three";
import type { Vec3Spec } from "../config/models";

export type ModelBoundsSummary = {
  readonly center: Vec3Spec;
  readonly height: number;
  readonly horizontalSpan: number;
};

type FittedCameraSpec = {
  readonly target: Vec3Spec;
  readonly position: Vec3Spec;
  readonly minDistance: number;
  readonly maxDistance: number;
};

const MIN_ASPECT = 0.35;
const FIT_PADDING = 1.02;
const DEPTH_BIAS = 0.16;

function computeSceneBounds(scene: THREE.Object3D): THREE.Box3 {
  scene.updateWorldMatrix(true, true);
  const box = new THREE.Box3();
  const meshBox = new THREE.Box3();
  scene.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) {
      return;
    }
    const geom = obj.geometry as THREE.BufferGeometry;
    if (geom.boundingBox === null) {
      geom.computeBoundingBox();
    }
    if (geom.boundingBox !== null) {
      meshBox.copy(geom.boundingBox).applyMatrix4(obj.matrixWorld);
      box.union(meshBox);
    }
  });
  return box;
}

export function measureModelWithPedestal(
  scene: THREE.Object3D,
  pedestalOuterRadius: number,
  pedestalBottomY = -0.02,
): ModelBoundsSummary {
  const box = computeSceneBounds(scene);
  if (box.isEmpty()) {
    return {
      center: { x: 0, y: 0.35, z: 0 },
      height: 0.7,
      horizontalSpan: Math.max(pedestalOuterRadius * 2, 0.8),
    };
  }

  const starSpan = pedestalOuterRadius * 0.96;
  box.expandByPoint(new THREE.Vector3(-starSpan, pedestalBottomY, -starSpan));
  box.expandByPoint(new THREE.Vector3(starSpan, 0.02, starSpan));

  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const horizontalSpan = Math.max(size.x, size.z, starSpan * 2);

  return {
    center: { x: center.x, y: center.y, z: center.z },
    height: Math.max(size.y, 0.2),
    horizontalSpan: Math.max(horizontalSpan, 0.2),
  };
}

export function computeFittedCamera(
  bounds: ModelBoundsSummary,
  aspect: number,
  fovDeg: number,
  viewDirection: Vec3Spec,
): FittedCameraSpec {
  const safeAspect = Math.max(aspect, MIN_ASPECT);
  const vFovRad = (fovDeg * Math.PI) / 180;
  const tanHalfV = Math.tan(vFovRad / 2);
  const tanHalfH = tanHalfV * safeAspect;

  const distV = (bounds.height * 0.5) / tanHalfV;
  const distH = (bounds.horizontalSpan * 0.5) / tanHalfH;
  const distance = (Math.max(distV, distH) + bounds.horizontalSpan * DEPTH_BIAS) * FIT_PADDING;

  const dir = new THREE.Vector3(viewDirection.x, viewDirection.y, viewDirection.z);
  if (dir.lengthSq() < 1e-6) {
    dir.set(0, 0.22, 1);
  }
  dir.normalize();

  const { x: cx, y: cy, z: cz } = bounds.center;
  return {
    target: { x: cx, y: cy, z: cz },
    position: {
      x: cx + dir.x * distance,
      y: cy + dir.y * distance,
      z: cz + dir.z * distance,
    },
    minDistance: distance * 0.55,
    maxDistance: distance * 2.1,
  };
}
