import {
  EXTRA_ANIMATION_PRESETS,
  type CommuteAnimationPresetName,
  type SecurityAnimationPresetName,
} from "./extraAnimationPresets";
import {
  LANGUAGE_ANIMATION_PRESETS,
  type LanguageAnimationPresetName,
} from "./languageAnimationPresets";
import { TIME_ANIMATION_PRESETS, type TimeAnimationPresetName } from "./timeAnimationPresets";

export type AnimationPresetName =
  | "celestial-sky"
  | "celestial-orb"
  | "aurora-waves"
  | "sparkle-burst"
  | "radar-pulse"
  | "orbital-compass"
  | LanguageAnimationPresetName
  | CommuteAnimationPresetName
  | SecurityAnimationPresetName
  | TimeAnimationPresetName;

export type AnimationSpeed = "fast" | "normal" | "slow";
export type AnimationTrigger = "state" | "hover" | "press" | "always";

export type AnimationStageHost = {
  readonly getAttribute: (name: string) => string | null;
  readonly setAttribute: (name: string, value: string) => void;
  readonly replaceChildren: () => void;
  readonly insertAdjacentHTML: (position: InsertPosition, html: string) => void;
};

export type AnimationDecoratorHost = {
  readonly setAttribute: (name: string, value: string) => void;
  readonly removeAttribute: (name: string) => void;
};

const CELESTIAL_SKY_SVG = [
  '<svg class="anim_svg anim_celestial_sky" viewBox="0 0 120 56" preserveAspectRatio="xMidYMid meet" aria-hidden="true">',
  '<g class="anim_halo"><circle class="anim_halo_outer" cx="30" cy="28" r="34" /><circle class="anim_halo_mid" cx="30" cy="28" r="24" /><circle class="anim_halo_inner" cx="30" cy="28" r="15" /></g>',
  '<g class="anim_clouds_back"><circle cx="48" cy="54" r="14" /><circle cx="68" cy="50" r="16" /><circle cx="90" cy="53" r="15" /><circle cx="109" cy="48" r="16" /></g>',
  '<g class="anim_clouds_front"><circle cx="54" cy="59" r="13" /><circle cx="75" cy="56" r="15" /><circle cx="96" cy="58" r="14" /><circle cx="115" cy="53" r="15" /></g>',
  '<g class="anim_stars"><path class="anim_star anim_star_a" d="M22 10 L23.6 14.4 L28 16 L23.6 17.6 L22 22 L20.4 17.6 L16 16 L20.4 14.4 Z" /><path class="anim_star anim_star_b" d="M44 19 L45.2 22.3 L48.5 23.5 L45.2 24.7 L44 28 L42.8 24.7 L39.5 23.5 L42.8 22.3 Z" /><circle class="anim_star_dot anim_star_a" cx="34" cy="40" r="1.5" /><path class="anim_shooting_star" d="M48 11 L28 24" /></g>',
  "</svg>",
].join("");

const CELESTIAL_ORB_SVG = [
  '<svg class="anim_svg anim_celestial_orb" viewBox="0 0 32 32" aria-hidden="true">',
  '<g class="anim_sun_rays"><line x1="16" y1="2.2" x2="16" y2="5.4" /><line x1="16" y1="26.6" x2="16" y2="29.8" /><line x1="2.2" y1="16" x2="5.4" y2="16" /><line x1="26.6" y1="16" x2="29.8" y2="16" /><line x1="6.2" y1="6.2" x2="8.5" y2="8.5" /><line x1="23.5" y1="23.5" x2="25.8" y2="25.8" /><line x1="25.8" y1="6.2" x2="23.5" y2="8.5" /><line x1="8.5" y1="23.5" x2="6.2" y2="25.8" /></g>',
  '<circle class="anim_sun_disc" cx="16" cy="16" r="9.4" />',
  '<g class="anim_moon_group"><circle class="anim_moon_disc" cx="16" cy="16" r="11" /><circle class="anim_moon_crater" cx="12.4" cy="12.8" r="2.7" /><circle class="anim_moon_crater" cx="20.4" cy="18.6" r="2.1" /></g>',
  "</svg>",
].join("");

const AURORA_WAVES_SVG = [
  '<svg class="anim_svg anim_aurora_waves" viewBox="0 0 120 56" preserveAspectRatio="xMidYMid meet" aria-hidden="true">',
  '<path class="anim_wave anim_wave_a" d="M-10 38 C20 18 52 50 86 24 C104 12 118 22 134 16 L134 76 L-10 76 Z" />',
  '<path class="anim_wave anim_wave_b" d="M-10 44 C26 28 58 14 92 34 C108 42 120 32 134 26 L134 76 L-10 76 Z" />',
  '<path class="anim_wave anim_wave_c" d="M-10 24 C24 38 56 12 88 28 C108 38 122 22 134 18" />',
  "</svg>",
].join("");

const SPARKLE_BURST_SVG = [
  '<svg class="anim_svg anim_sparkle_burst" viewBox="0 0 32 32" aria-hidden="true">',
  '<path class="anim_sparkle_main" d="M16 4 L18.8 13.2 L28 16 L18.8 18.8 L16 28 L13.2 18.8 L4 16 L13.2 13.2 Z" />',
  '<circle class="anim_sparkle_orb" cx="7" cy="8" r="1.9" /><circle class="anim_sparkle_orb" cx="25" cy="9" r="1.6" />',
  '<circle class="anim_sparkle_orb" cx="24" cy="24" r="1.9" /><circle class="anim_sparkle_orb" cx="8" cy="24" r="1.4" />',
  "</svg>",
].join("");

const RADAR_PULSE_SVG = [
  '<svg class="anim_svg anim_radar_pulse" viewBox="0 0 64 64" aria-hidden="true">',
  '<circle class="anim_radar_ring anim_radar_ring_a" cx="32" cy="32" r="22" /><circle class="anim_radar_ring" cx="32" cy="32" r="14" />',
  '<path class="anim_radar_sweep" d="M32 32 L32 8 A24 24 0 0 1 54 24 Z" /><circle class="anim_radar_core" cx="32" cy="32" r="4.5" />',
  "</svg>",
].join("");

const ORBITAL_COMPASS_SVG = [
  '<svg class="anim_svg anim_orbital_compass" viewBox="0 0 32 32" aria-hidden="true">',
  '<circle class="anim_compass_ring" cx="16" cy="16" r="11.5" />',
  '<g class="anim_compass_needle"><polygon class="anim_compass_north" points="16,6 19.2,16 16,14.2 12.8,16" /><polygon class="anim_compass_south" points="16,26 19.2,16 16,17.8 12.8,16" /></g>',
  '<circle class="anim_compass_hub" cx="16" cy="16" r="2.2" />',
  "</svg>",
].join("");

export const ANIMATION_PRESETS: Record<AnimationPresetName, string> = {
  "celestial-sky": CELESTIAL_SKY_SVG,
  "celestial-orb": CELESTIAL_ORB_SVG,
  "aurora-waves": AURORA_WAVES_SVG,
  "sparkle-burst": SPARKLE_BURST_SVG,
  "radar-pulse": RADAR_PULSE_SVG,
  "orbital-compass": ORBITAL_COMPASS_SVG,
  ...LANGUAGE_ANIMATION_PRESETS,
  ...EXTRA_ANIMATION_PRESETS,
  ...TIME_ANIMATION_PRESETS,
};

export function syncAnimationStage(
  stage: AnimationStageHost | null,
  preset: AnimationPresetName,
): void {
  if (stage === null) {
    return;
  }
  const key = `preset:${preset}`;
  if (stage.getAttribute("data-svg-key") === key) {
    return;
  }
  stage.setAttribute("data-svg-key", key);
  stage.replaceChildren();
  stage.insertAdjacentHTML("afterbegin", ANIMATION_PRESETS[preset]);
}

export function setHostEngaged(host: AnimationDecoratorHost | null, engaged: boolean): void {
  if (host === null) {
    return;
  }
  if (engaged) {
    host.setAttribute("data-engaged", "true");
    return;
  }
  host.removeAttribute("data-engaged");
}
