import { describe, expect, it } from "vitest";
import {
  ALL_NIGHT_SKY_FEATURES,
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
  type StarSpec,
  stepScalarToward,
} from "../src/domain/nightSky";

describe("nightSky scalar math, easing & feature flags", () => {
  it("clamps unit values and computes exact cubic ease-in-out curve", () => {
    expect(clampUnit(Number.NaN)).toBe(0);
    expect(clampUnit(Number.POSITIVE_INFINITY)).toBe(0);
    expect(clampUnit(-0.5)).toBe(0);
    expect(clampUnit(0)).toBe(0);
    expect(clampUnit(0.4)).toBe(0.4);
    expect(clampUnit(1)).toBe(1);
    expect(clampUnit(2.5)).toBe(1);

    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(0.25)).toBeCloseTo(0.0625, 10);
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5, 10);
    expect(easeInOutCubic(0.75)).toBeCloseTo(0.9375, 10);
    expect(easeInOutCubic(1)).toBe(1);
  });

  it("resolves modes, features, defaults, and scalar transitions cleanly", () => {
    expect(NIGHT_SKY_FEATURE_KEYS).toHaveLength(7);
    expect(DEFAULT_NIGHT_SKY_FEATURES.parallax).toBe(false);
    expect(ALL_NIGHT_SKY_FEATURES.parallax).toBe(true);
    expect(resolveTargetProgress("morning")).toBe(1);
    expect(resolveTargetProgress("night")).toBe(0);
    expect(resolveVisualMode(0.49)).toBe("night");
    expect(resolveVisualMode(0.5)).toBe("morning");

    expect(resolveNightSkyFeatures(undefined)).toEqual(DEFAULT_NIGHT_SKY_FEATURES);
    expect(
      resolveNightSkyFeatures({
        nebula: false,
        aurora: false,
        stars: false,
        meteors: false,
        constellations: false,
        twinkle: false,
        parallax: true,
      }),
    ).toEqual({
      nebula: false,
      aurora: false,
      stars: false,
      meteors: false,
      constellations: false,
      twinkle: false,
      parallax: true,
    });

    expect(stepScalarToward(0.2, 1, 100, 0)).toBe(1);
    expect(stepScalarToward(0.2, 1, 0, 1000)).toBe(0.2);
    expect(stepScalarToward(0.2, 1, -10, 1000)).toBe(0.2);
    expect(stepScalarToward(0.2, 1, 250, 1000)).toBeCloseTo(0.45, 10);
    expect(stepScalarToward(0.8, 0, 250, 1000)).toBeCloseTo(0.55, 10);
    expect(stepScalarToward(0.9, 1, 250, 1000)).toBe(1);
  });
});

describe("nightSky starfield generation, alpha & meteor vectors", () => {
  it("computes star counts across zero, min, middle, density-scaled, and max clamps", () => {
    expect(computeStarCount(0, 500, 1)).toBe(0);
    expect(computeStarCount(500, 0, 1)).toBe(0);
    expect(computeStarCount(500, 500, 0)).toBe(0);
    expect(computeStarCount(500, 500, Number.NaN)).toBe(0);
    expect(computeStarCount(100, 100, 1)).toBe(24);
    expect(computeStarCount(1000, 520, 1)).toBe(100);
    expect(computeStarCount(1000, 520, 2)).toBe(200);
    expect(computeStarCount(4000, 4000, 2)).toBe(900);
  });

  it("generates exact Mulberry32 PRNG outputs and exact starfield geometry", () => {
    expect(createStarfieldSpecs(0, 500, 1)).toEqual([]);
    const randA = createSeededRandom(42);
    const firstThree = [randA(), randA(), randA()];
    expect(firstThree[0]).toBeCloseTo(0.6011037519201636, 12);
    expect(firstThree[1]).toBeCloseTo(0.44829055899754167, 12);
    expect(firstThree[2]).toBeCloseTo(0.8524657934904099, 12);
    const randNeg = createSeededRandom(-1);
    expect(randNeg()).toBeCloseTo(0.8964226141106337, 12);

    const refRand = createSeededRandom(42);
    const sizeCurve0 = refRand() ** 2.6;
    const expectedStar0 = {
      x: refRand() * 1000,
      y: refRand() * 520,
      radius: 0.45 + sizeCurve0 * 2.15,
      brightness: clampUnit(0.22 + sizeCurve0 * 0.52 + refRand() * 0.26),
      twinklePhase: refRand() * Math.PI * 2,
      twinkleSpeed: 0.7 + refRand() * 1.9,
    };
    const exactStars = createStarfieldSpecs(1000, 520, 1, 42);
    expect(exactStars[0]?.x).toBeCloseTo(expectedStar0.x, 10);
    expect(exactStars[0]?.y).toBeCloseTo(expectedStar0.y, 10);
    expect(exactStars[0]?.radius).toBeCloseTo(expectedStar0.radius, 10);
    expect(exactStars[0]?.brightness).toBeCloseTo(expectedStar0.brightness, 10);
    expect(exactStars[0]?.twinklePhase).toBeCloseTo(expectedStar0.twinklePhase, 10);
    expect(exactStars[0]?.twinkleSpeed).toBeCloseTo(expectedStar0.twinkleSpeed, 10);

    const stars = createStarfieldSpecs(1000, 1040, 1, NIGHT_SKY_DEFAULTS.starfieldSeed);
    expect(stars).toHaveLength(200);
    const crossStars = stars.filter((s) => s.isCross);
    expect(crossStars).toHaveLength(16);
    const nonCrossMax = Math.max(...stars.filter((s) => !s.isCross).map((s) => s.radius));
    const crossMin = Math.min(...crossStars.map((s) => s.radius));
    expect(crossMin).toBeGreaterThanOrEqual(nonCrossMax);
    expect(new Set(stars.map((s) => s.tint))).toEqual(
      new Set(["coolWhite", "paleCyan", "lavender", "softGold"]),
    );
  });

  it("computes exact star alpha with and without twinkle and morning fade", () => {
    const star: StarSpec = {
      x: 10,
      y: 20,
      radius: 1.5,
      brightness: 0.6,
      twinklePhase: 0,
      twinkleSpeed: Math.PI / 2,
      tint: "coolWhite",
      isCross: false,
    };

    expect(computeStarAlpha(star, 0, 0, false)).toBeCloseTo(0.6 * 0.92, 10);
    expect(computeStarAlpha(star, 1, 0, true)).toBeCloseTo(0.6 * 1.0, 10);
    expect(computeStarAlpha(star, 3, 0, true)).toBeCloseTo(0.6 * (0.72 - 0.28), 10);

    const dimStar: StarSpec = { ...star, brightness: 0.325 };
    expect(computeStarAlpha(dimStar, 0, 0.5, false)).toBe(0);

    const morning = 0.5;
    const threshold = morning * 0.65;
    const morningFactor = (0.6 - threshold) / (1 - threshold);
    expect(computeStarAlpha(star, 0, morning, false)).toBeCloseTo(
      0.6 * morningFactor * 0.92 * (1 - morning * 0.24),
      10,
    );
  });

  it("computes exact meteor vectors and falls back to 215 degrees on non-finite angles", () => {
    const right = computeMeteorVector(0);
    expect(right.dx).toBeCloseTo(1, 10);
    expect(right.dy).toBeCloseTo(0, 10);
    expect(right.angleRad).toBe(0);

    const up = computeMeteorVector(90);
    expect(up.dx).toBeCloseTo(0, 10);
    expect(up.dy).toBeCloseTo(-1, 10);
    expect(up.angleRad).toBeCloseTo(Math.PI / 2, 10);

    const fallback = computeMeteorVector(Number.NaN);
    const expectedRad = (215 * Math.PI) / 180;
    expect(fallback.angleRad).toBeCloseTo(expectedRad, 10);
    expect(fallback.dx).toBeCloseTo(Math.cos(expectedRad), 10);
    expect(fallback.dy).toBeCloseTo(-Math.sin(expectedRad), 10);
  });
});
