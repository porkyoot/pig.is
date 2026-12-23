import type { ReactNode } from "react";
import type { StarTint } from "../tokens/nightSkyPalette";

export type SkyMode = "night" | "morning";

export type NightSkyBackdrop = "fixed" | "absolute";

export type NightSkyFeatureKey =
  "nebula" | "aurora" | "stars" | "meteors" | "constellations" | "twinkle" | "parallax";

export const NIGHT_SKY_FEATURE_KEYS: readonly NightSkyFeatureKey[] = [
  "nebula",
  "aurora",
  "stars",
  "meteors",
  "constellations",
  "twinkle",
  "parallax",
];

export type NightSkyFeatures = Partial<Readonly<Record<NightSkyFeatureKey, boolean>>>;

export type ResolvedNightSkyFeatures = Readonly<Record<NightSkyFeatureKey, boolean>>;

export type NightSkyProps = {
  readonly mode?: SkyMode;
  readonly morningProgressOverride?: number;
  readonly features?: NightSkyFeatures;
  readonly starDensity?: number;
  readonly meteorFrequency?: number;
  readonly meteorAngleDeg?: number;
  readonly auroraIntensity?: number;
  readonly transitionDurationMs?: number;
  readonly backdrop?: NightSkyBackdrop;
  readonly syncChannel?: boolean;
  readonly syncTheme?: boolean;
  readonly className?: string;
  readonly children?: ReactNode;
};

export type StarSpec = {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly brightness: number;
  readonly twinklePhase: number;
  readonly twinkleSpeed: number;
  readonly tint: StarTint;
  readonly isCross: boolean;
};

export type MeteorVector = {
  readonly dx: number;
  readonly dy: number;
  readonly angleRad: number;
};

export const DEFAULT_NIGHT_SKY_FEATURES: ResolvedNightSkyFeatures = {
  nebula: true,
  aurora: true,
  stars: true,
  meteors: true,
  constellations: true,
  twinkle: true,
  parallax: false,
};

export const ALL_NIGHT_SKY_FEATURES: ResolvedNightSkyFeatures = {
  nebula: true,
  aurora: true,
  stars: true,
  meteors: true,
  constellations: true,
  twinkle: true,
  parallax: true,
};

export const NIGHT_SKY_DEFAULTS = {
  mode: "night" as SkyMode,
  starDensity: 1,
  meteorFrequency: 1,
  meteorAngleDeg: 215,
  auroraIntensity: 1,
  transitionDurationMs: 1400,
  backdrop: "fixed" as NightSkyBackdrop,
  layerFadeMs: 400,
  maxDpr: 1.75,
  starfieldSeed: 0x57a4_c31e,
} as const;

const STAR_TINT_WEIGHTS: readonly { readonly threshold: number; readonly tint: StarTint }[] = [
  { threshold: 0.56, tint: "coolWhite" },
  { threshold: 0.78, tint: "paleCyan" },
  { threshold: 0.92, tint: "lavender" },
  { threshold: 1.0, tint: "softGold" },
];

export function clampUnit(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  if (value <= 0) {
    return 0;
  }
  if (value >= 1) {
    return 1;
  }
  return value;
}

export function easeInOutCubic(progress: number): number {
  const t = clampUnit(progress);
  if (t < 0.5) {
    return 4 * t * t * t;
  }
  const shifted = -2 * t + 2;
  return 1 - (shifted * shifted * shifted) / 2;
}

export function resolveTargetProgress(mode: SkyMode): number {
  return mode === "morning" ? 1 : 0;
}

export function resolveVisualMode(morningProgress: number): SkyMode {
  return clampUnit(morningProgress) >= 0.5 ? "morning" : "night";
}

export function resolveNightSkyFeatures(features?: NightSkyFeatures): ResolvedNightSkyFeatures {
  if (features === undefined) {
    return DEFAULT_NIGHT_SKY_FEATURES;
  }
  return {
    nebula: features.nebula ?? DEFAULT_NIGHT_SKY_FEATURES.nebula,
    aurora: features.aurora ?? DEFAULT_NIGHT_SKY_FEATURES.aurora,
    stars: features.stars ?? DEFAULT_NIGHT_SKY_FEATURES.stars,
    meteors: features.meteors ?? DEFAULT_NIGHT_SKY_FEATURES.meteors,
    constellations: features.constellations ?? DEFAULT_NIGHT_SKY_FEATURES.constellations,
    twinkle: features.twinkle ?? DEFAULT_NIGHT_SKY_FEATURES.twinkle,
    parallax: features.parallax ?? DEFAULT_NIGHT_SKY_FEATURES.parallax,
  };
}

export function stepScalarToward(
  current: number,
  target: number,
  deltaMs: number,
  durationMs: number,
): number {
  if (durationMs <= 0 || deltaMs <= 0) {
    return durationMs <= 0 ? target : current;
  }
  const maxStep = deltaMs / durationMs;
  const diff = target - current;
  if (Math.abs(diff) <= maxStep) {
    return target;
  }
  return current + Math.sign(diff) * maxStep;
}

export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b_79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function pickStarTint(sample: number): StarTint {
  for (const entry of STAR_TINT_WEIGHTS) {
    if (sample < entry.threshold) {
      return entry.tint;
    }
  }
  return "softGold";
}

export function computeStarCount(width: number, height: number, density: number): number {
  if (width <= 0 || height <= 0 || density <= 0 || !Number.isFinite(density)) {
    return 0;
  }
  const area = width * height;
  const raw = Math.round((area / 5200) * density);
  return Math.max(24, Math.min(900, raw));
}

export function createStarfieldSpecs(
  width: number,
  height: number,
  density: number,
  seed: number = NIGHT_SKY_DEFAULTS.starfieldSeed,
): readonly StarSpec[] {
  const count = computeStarCount(width, height, density);
  if (count === 0) {
    return [];
  }
  const rand = createSeededRandom(seed);
  const crossCutoff = Math.max(1, Math.floor(count * 0.08));
  const rawStars: StarSpec[] = [];

  for (let i = 0; i < count; i += 1) {
    const sizeCurve = rand() ** 2.6;
    const radius = 0.45 + sizeCurve * 2.15;
    rawStars.push({
      x: rand() * width,
      y: rand() * height,
      radius,
      brightness: clampUnit(0.22 + sizeCurve * 0.52 + rand() * 0.26),
      twinklePhase: rand() * Math.PI * 2,
      twinkleSpeed: 0.7 + rand() * 1.9,
      tint: pickStarTint(rand()),
      isCross: false,
    });
  }

  const sortedIndices = rawStars
    .map((star, index) => ({ index, radius: star.radius }))
    .sort((a, b) => b.radius - a.radius);
  const crossSet = new Set(sortedIndices.slice(0, crossCutoff).map((item) => item.index));

  return rawStars.map((star, index) => (crossSet.has(index) ? { ...star, isCross: true } : star));
}

export function computeStarAlpha(
  star: StarSpec,
  timeSec: number,
  morningProgress: number,
  twinkle: boolean,
): number {
  const morning = clampUnit(morningProgress);
  const visibilityThreshold = morning * 0.65;
  if (star.brightness <= visibilityThreshold) {
    return 0;
  }
  const morningFactor =
    morning <= 0
      ? 1
      : clampUnit((star.brightness - visibilityThreshold) / Math.max(0.05, 1 - visibilityThreshold));
  const oscillation = twinkle
    ? 0.72 + 0.28 * Math.sin(timeSec * star.twinkleSpeed + star.twinklePhase)
    : 0.92;
  return clampUnit(star.brightness * morningFactor * oscillation * (1 - morning * 0.24));
}

export function computeMeteorVector(angleDeg: number): MeteorVector {
  const safeDeg = Number.isFinite(angleDeg) ? angleDeg : NIGHT_SKY_DEFAULTS.meteorAngleDeg;
  const angleRad = (safeDeg * Math.PI) / 180;
  return { dx: Math.cos(angleRad), dy: -Math.sin(angleRad), angleRad };
}
