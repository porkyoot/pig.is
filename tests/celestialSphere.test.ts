import { describe, expect, it } from "vitest";
import {
  clampSphereFov,
  clampSpherePitch,
  DEFAULT_SPHERE_CAMERA,
  projectSpherePoint,
  SKY_SPHERE_PLACEMENTS,
  type SkySphereCamera,
} from "../src/domain/celestialSphere";

describe("celestialSphere camera clamping & placements", () => {
  it("clamps field of view strictly between 38 and 96 degrees", () => {
    expect(clampSphereFov(10)).toBe(38);
    expect(clampSphereFov(38)).toBe(38);
    expect(clampSphereFov(38.5)).toBe(38.5);
    expect(clampSphereFov(68)).toBe(68);
    expect(clampSphereFov(96)).toBe(96);
    expect(clampSphereFov(120)).toBe(96);
  });

  it("clamps pitch symmetrically to ±0.44π radians", () => {
    const limit = Math.PI * 0.44;
    expect(clampSpherePitch(-Math.PI)).toBeCloseTo(-limit, 10);
    expect(clampSpherePitch(-limit)).toBeCloseTo(-limit, 10);
    expect(clampSpherePitch(0.25)).toBeCloseTo(0.25, 10);
    expect(clampSpherePitch(limit)).toBeCloseTo(limit, 10);
    expect(clampSpherePitch(Math.PI)).toBeCloseTo(limit, 10);
  });

  it("exposes default camera and seven placements with belly-star inside galaxy", () => {
    expect(DEFAULT_SPHERE_CAMERA).toEqual({ yaw: 0, pitch: 0.08, fovDeg: 68 });
    expect(SKY_SPHERE_PLACEMENTS).toHaveLength(7);
    const belly = SKY_SPHERE_PLACEMENTS.find((p) => p.id === "belly-star");
    expect(belly).toEqual({
      id: "belly-star",
      raRad: 0.0,
      decRad: 0.14,
      scale: 1.28,
      inGalaxy: true,
    });
    const nonGalaxy = SKY_SPHERE_PLACEMENTS.filter((p) => !p.inGalaxy);
    expect(nonGalaxy.map((p) => p.id)).toEqual([
      "constellations-right-arm",
      "constellations-left-arm",
      "constellations-right-hip",
      "constellations-left-hip",
      "constellations-ears",
      "constellations-wings",
    ]);
  });
});

describe("projectSpherePoint 3D celestial projection", () => {
  it("projects points onto viewport center when looking straight ahead", () => {
    const camera: SkySphereCamera = { yaw: 0, pitch: 0, fovDeg: 90 };
    const center = projectSpherePoint({
      raRad: 0,
      decRad: 0,
      camera,
      width: 800,
      height: 600,
    });
    expect(center.visible).toBe(true);
    expect(center.x).toBeCloseTo(400, 6);
    expect(center.y).toBeCloseTo(300, 6);
    expect(center.depth).toBeCloseTo(1, 6);
    expect(center.scale).toBeCloseTo(300, 6);
  });

  it("applies exact yaw, pitch, and asymmetric viewport focal projection", () => {
    const camera: SkySphereCamera = { yaw: 0.3, pitch: -0.2, fovDeg: 60 };
    const raRad = 0.5;
    const decRad = 0.25;
    const width = 1000;
    const height = 500;
    const cosDec = Math.cos(decRad);
    const wx = cosDec * Math.sin(raRad);
    const wy = Math.sin(decRad);
    const wz = cosDec * Math.cos(raRad);
    const rx = wx * Math.cos(camera.yaw) - wz * Math.sin(camera.yaw);
    const rz0 = wx * Math.sin(camera.yaw) + wz * Math.cos(camera.yaw);
    const ry = wy * Math.cos(camera.pitch) - rz0 * Math.sin(camera.pitch);
    const rz = wy * Math.sin(camera.pitch) + rz0 * Math.cos(camera.pitch);
    const focal = (height * 0.5) / Math.tan(((camera.fovDeg * Math.PI) / 180) * 0.5);
    const expectedScale = focal / rz;

    const pt = projectSpherePoint({ raRad, decRad, camera, width, height });
    expect(pt.visible).toBe(true);
    expect(pt.depth).toBeCloseTo(rz, 10);
    expect(pt.scale).toBeCloseTo(expectedScale, 10);
    expect(pt.x).toBeCloseTo(width * 0.5 + rx * expectedScale, 10);
    expect(pt.y).toBeCloseTo(height * 0.5 - ry * expectedScale, 10);
  });

  it("hides points at or behind the 0.14 depth cutoff and shows points just in front", () => {
    const camera: SkySphereCamera = { yaw: 0, pitch: 0, fovDeg: 68 };
    const atCutoff = projectSpherePoint({
      raRad: Math.acos(0.14),
      decRad: 0,
      camera,
      width: 400,
      height: 600,
    });
    expect(atCutoff.visible).toBe(false);
    expect(atCutoff.x).toBe(-9999);
    expect(atCutoff.y).toBe(-9999);
    expect(atCutoff.scale).toBe(0);
    expect(atCutoff.depth).toBeCloseTo(0.14, 10);

    const justVisible = projectSpherePoint({
      raRad: Math.acos(0.141),
      decRad: 0,
      camera,
      width: 400,
      height: 600,
    });
    expect(justVisible.visible).toBe(true);
    expect(justVisible.depth).toBeCloseTo(0.141, 10);
    expect(justVisible.x).toBeGreaterThan(200);
  });
});
