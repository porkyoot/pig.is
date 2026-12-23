export const ANIMATION_PRESET_NAMES = [
  "celestial-sky",
  "celestial-orb",
  "aurora-waves",
  "sparkle-burst",
  "radar-pulse",
  "orbital-compass",
  "channel-map",
  "channel-flags",
  "channel-plane",
  "locale-flag-orb",
  "time-dial",
  "time-clock",
  "ampm-dial",
  "ampm-orb",
  "commute-path",
  "commute-walker",
  "security-vault",
  "security-padlock",
] as const;

export type AnimationPresetName = (typeof ANIMATION_PRESET_NAMES)[number];

export type AnimationSpeed = "fast" | "normal" | "slow";
export type AnimationTrigger = "state" | "hover" | "press" | "always";

const PRESET_SET: ReadonlySet<string> = new Set<string>(ANIMATION_PRESET_NAMES);

export function isAnimationPresetName(value: string): value is AnimationPresetName {
  return PRESET_SET.has(value);
}
