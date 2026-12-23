export type AnimationPresetName =
  | "celestial-sky"
  | "celestial-orb"
  | "aurora-waves"
  | "sparkle-burst"
  | "channel-map"
  | "channel-plane"
  | "locale-flag-orb";

export type AnimationSpeed = "fast" | "normal" | "slow";
export type AnimationTrigger = "state" | "hover" | "press" | "always";

const ANIMATION_ICON_BY_PRESET: Readonly<
  Record<AnimationPresetName, { readonly idle: string; readonly active: string }>
> = {
  "celestial-sky": { idle: "wb_sunny", active: "nights_stay" },
  "celestial-orb": { idle: "light_mode", active: "dark_mode" },
  "aurora-waves": { idle: "spa", active: "bolt" },
  "sparkle-burst": { idle: "auto_awesome", active: "flare" },
  "channel-map": { idle: "public", active: "translate" },
  "channel-plane": { idle: "flight_takeoff", active: "flight_land" },
  "locale-flag-orb": { idle: "language", active: "translate" },
};

export function resolveAnimationPresetGlyph(preset: AnimationPresetName, active: boolean): string {
  const entry = ANIMATION_ICON_BY_PRESET[preset];
  return active ? entry.active : entry.idle;
}
