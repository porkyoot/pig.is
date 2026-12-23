import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  buildStarGlyphPath,
  CONSTELLATION_VIEWBOX,
  CORNER_CONSTELLATIONS,
  resolveConstellationSegments,
} from "../src/domain/constellations";
import {
  clampUnit,
  computeMeteorVector,
  computeStarAlpha,
  computeStarCount,
  createSeededRandom,
  createStarfieldSpecs,
  DEFAULT_NIGHT_SKY_FEATURES,
  easeInOutCubic,
  NIGHT_SKY_DEFAULTS,
  NIGHT_SKY_FEATURE_KEYS,
  resolveNightSkyFeatures,
  resolveTargetProgress,
  resolveVisualMode,
  stepScalarToward,
} from "../src/domain/nightSky";
import { getNightSkyCopy } from "../src/i18n/nightSkyCopy";
import {
  blendRgb,
  formatRgba,
  NIGHT_SKY_MORNING_PEARL_RGB,
  NIGHT_SKY_STAR_RGB,
} from "../src/tokens/nightSkyPalette";

describe("NightSky domain math, easing, PRNG, and feature resolution", () => {
  it("resolves defaults and individual feature overrides cleanly", () => {
    expect(resolveNightSkyFeatures()).toEqual(DEFAULT_NIGHT_SKY_FEATURES);
    expect(resolveNightSkyFeatures({ aurora: false, parallax: true })).toEqual({
      nebula: true,
      aurora: false,
      stars: true,
      meteors: true,
      constellations: true,
      twinkle: true,
      parallax: true,
    });
    expect(resolveTargetProgress("night")).toBe(0);
    expect(resolveTargetProgress("morning")).toBe(1);
    expect(resolveVisualMode(0)).toBe("night");
    expect(resolveVisualMode(0.49)).toBe("night");
    expect(resolveVisualMode(0.5)).toBe("morning");
    expect(resolveVisualMode(1)).toBe("morning");
    expect(NIGHT_SKY_FEATURE_KEYS).toHaveLength(7);
  });

  it("clamps invalid and out-of-range scalars and eases monotonically", () => {
    expect(clampUnit(Number.NaN)).toBe(0);
    expect(clampUnit(Number.POSITIVE_INFINITY)).toBe(0);
    expect(clampUnit(-0.5)).toBe(0);
    expect(clampUnit(1.5)).toBe(1);
    expect(clampUnit(0.42)).toBe(0.42);

    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(0.5)).toBe(0.5);
    expect(easeInOutCubic(1)).toBe(1);
    expect(easeInOutCubic(0.25)).toBeCloseTo(0.0625, 5);
    expect(easeInOutCubic(0.75)).toBeCloseTo(0.9375, 5);

    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        (a, b) => {
          const lo = Math.min(a, b);
          const hi = Math.max(a, b);
          expect(easeInOutCubic(lo)).toBeLessThanOrEqual(easeInOutCubic(hi) + 1e-12);
          expect(easeInOutCubic(lo)).toBeGreaterThanOrEqual(0);
          expect(easeInOutCubic(hi)).toBeLessThanOrEqual(1);
        },
      ),
    );
  });

  it("steps scalars smoothly toward targets and snaps when duration <= 0", () => {
    expect(stepScalarToward(0, 1, 200, 400)).toBeCloseTo(0.5, 5);
    expect(stepScalarToward(0.8, 1, 200, 400)).toBe(1);
    expect(stepScalarToward(1, 0, 100, 400)).toBeCloseTo(0.75, 5);
    expect(stepScalarToward(0.2, 1, 0, 400)).toBeCloseTo(0.2, 5);
    expect(stepScalarToward(0.2, 1, 16, 0)).toBe(1);
  });

  it("generates deterministic starfields with top 8% cross stars and morning threshold filtering", () => {
    const r1 = createSeededRandom(42);
    const r2 = createSeededRandom(42);
    const seq1 = [r1(), r1(), r1(), r1()];
    const seq2 = [r2(), r2(), r2(), r2()];
    expect(seq1).toEqual(seq2);
    for (const v of seq1) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }

    expect(computeStarCount(0, 600, 1)).toBe(0);
    expect(computeStarCount(800, 600, 0)).toBe(0);
    expect(computeStarCount(800, 600, Number.NaN)).toBe(0);
    expect(createStarfieldSpecs(0, 0, 1)).toEqual([]);

    const starsA = createStarfieldSpecs(1280, 720, 1);
    const starsB = createStarfieldSpecs(1280, 720, 1);
    expect(starsA).toEqual(starsB);
    expect(starsA.length).toBeGreaterThanOrEqual(24);
    const crossCount = starsA.filter((star) => star.isCross).length;
    expect(crossCount).toBe(Math.max(1, Math.floor(starsA.length * 0.08)));

    const dimStar = {
      x: 10,
      y: 10,
      radius: 1,
      brightness: 0.4,
      twinklePhase: 0,
      twinkleSpeed: 1,
      tint: "coolWhite" as const,
      isCross: false,
    };
    const brightStar = { ...dimStar, brightness: 0.95 };
    expect(computeStarAlpha(dimStar, 0, 1, false)).toBe(0);
    expect(computeStarAlpha(dimStar, 0, 0, false)).toBeGreaterThan(0.3);
    expect(computeStarAlpha(brightStar, 0, 1, false)).toBeGreaterThan(0.5);
    expect(computeStarAlpha(brightStar, 1.5, 0, true)).toBeGreaterThan(0.5);
  });

  it("computes parallel meteor unit vectors and falls back on non-finite angles", () => {
    const vec = computeMeteorVector(NIGHT_SKY_DEFAULTS.meteorAngleDeg);
    expect(vec.dx).toBeLessThan(0);
    expect(vec.dy).toBeGreaterThan(0);
    expect(Math.hypot(vec.dx, vec.dy)).toBeCloseTo(1, 6);

    const fallback = computeMeteorVector(Number.NaN);
    expect(fallback).toEqual(vec);
  });
});

describe("Corner constellations geometry, StarGlyph paths, palette, and i18n copy", () => {
  it("defines 4 corner constellations with valid star endpoints and open center", () => {
    expect(CONSTELLATION_VIEWBOX.attr).toBe("0 0 1000 562");
    expect(CORNER_CONSTELLATIONS).toHaveLength(4);
    expect(CORNER_CONSTELLATIONS.map((c) => c.corner)).toEqual([
      "top-left",
      "bottom-left",
      "top-right",
      "bottom-right",
    ]);

    for (const constellation of CORNER_CONSTELLATIONS) {
      const segments = resolveConstellationSegments(constellation);
      expect(segments).toHaveLength(constellation.edges.length);
      for (const star of constellation.stars) {
        const inCenter = star.x > 340 && star.x < 640 && star.y > 215 && star.y < 330;
        expect(inCenter).toBe(false);
      }
    }
  });

  it("builds valid SVG paths for both 4-point sparkles and 5-point stars", () => {
    const fourPath = buildStarGlyphPath(100, 100, 10, 4);
    expect(fourPath.startsWith("M 100 90")).toBe(true);
    expect(fourPath).toContain("Q ");
    expect(fourPath.endsWith("Z")).toBe(true);

    const fivePath = buildStarGlyphPath(50, 60, 12, 5);
    expect(fivePath.startsWith("M 50 48")).toBe(true);
    expect(fivePath.split("L ")).toHaveLength(10);
    expect(fivePath.endsWith("Z")).toBe(true);

    expect(buildStarGlyphPath(0, 0, Number.NaN, 4)).toContain("M 0 -1");
  });

  it("formats and blends palette colors and exposes localized copy in EN and FR", () => {
    expect(formatRgba(NIGHT_SKY_STAR_RGB.coolWhite, 0.5)).toBe("rgba(242, 248, 255, 0.500)");
    expect(formatRgba(NIGHT_SKY_MORNING_PEARL_RGB, 2)).toBe("rgba(255, 251, 255, 1.000)");
    expect(blendRgb([0, 0, 0], [100, 200, 50], 0.5)).toEqual([50, 100, 25]);

    const enCopy = getNightSkyCopy("en");
    const frCopy = getNightSkyCopy("fr");
    expect(enCopy.modeNight).toBe("Night");
    expect(frCopy.modeNight).toBe("Nuit");
    expect(enCopy.featureLabels.aurora).toBe("Aurora");
    expect(frCopy.featureLabels.aurora).toBe("Aurore");
  });
});
