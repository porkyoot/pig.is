export type RgbTriplet = readonly [number, number, number];

export type StarTint = "coolWhite" | "paleCyan" | "lavender" | "softGold";

export const NIGHT_SKY_STAR_RGB: Readonly<Record<StarTint, RgbTriplet>> = {
  coolWhite: [242, 248, 255],
  paleCyan: [176, 236, 255],
  lavender: [216, 198, 255],
  softGold: [255, 232, 184],
};

export const NIGHT_SKY_MORNING_PEARL_RGB: RgbTriplet = [255, 251, 255];

export const NIGHT_SKY_METEOR_PALETTE = {
  headCore: [255, 255, 255] as RgbTriplet,
  headGlowNight: [148, 226, 255] as RgbTriplet,
  headGlowMorning: [255, 244, 255] as RgbTriplet,
  tailBrightNight: [224, 246, 255] as RgbTriplet,
  tailMidNight: [125, 211, 252] as RgbTriplet,
  tailBrightMorning: [255, 250, 255] as RgbTriplet,
  tailMidMorning: [220, 211, 248] as RgbTriplet,
} as const;

export const NIGHT_SKY_CONSTELLATION_PALETTE = {
  lineNight: [186, 232, 255] as RgbTriplet,
  lineMorning: [255, 250, 255] as RgbTriplet,
  starNight: [240, 249, 255] as RgbTriplet,
  starMorning: [255, 251, 254] as RgbTriplet,
  glowNight: [125, 211, 252] as RgbTriplet,
  glowMorning: [255, 248, 255] as RgbTriplet,
} as const;

export function formatRgba(rgb: RgbTriplet, alpha: number): string {
  const clamped = Math.max(0, Math.min(1, alpha));
  return `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${clamped.toFixed(3)})`;
}

export function blendRgb(from: RgbTriplet, to: RgbTriplet, factor: number): RgbTriplet {
  const t = Math.max(0, Math.min(1, factor));
  return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t];
}
