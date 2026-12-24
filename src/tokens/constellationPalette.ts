import type { ThemeMode } from "../domain/preferences";

export type HubTone = "streaming" | "perso" | "gaming" | "creative";

export type HubOrbPalette = {
  readonly base: string;
  readonly highlight: string;
  readonly edge: string;
  readonly ink: string;
};

export type ConstellationCanvasTheme = {
  readonly canvasBg: string;
  readonly hubs: Readonly<Record<HubTone, HubOrbPalette>>;
  readonly primaryLink: string;
  readonly dashedLink: string;
  readonly labelInk: string;
  readonly labelBg: string;
  readonly bubbleStroke: string;
  readonly bubbleHoverRing: string;
  readonly iconGlyphLight: string;
  readonly iconGlyphDark: string;
};

const HUB_ORBS: Readonly<Record<HubTone, HubOrbPalette>> = {
  streaming: {
    base: "#F49EC5",
    highlight: "#FFE4F0",
    edge: "#C94A86",
    ink: "#241B35",
  },
  perso: {
    base: "#58D5E8",
    highlight: "#DFFAFF",
    edge: "#1D89A8",
    ink: "#102330",
  },
  gaming: {
    base: "#75C960",
    highlight: "#E6FAD9",
    edge: "#2E7D32",
    ink: "#132917",
  },
  creative: {
    base: "#FFC438",
    highlight: "#FFF4CC",
    edge: "#C77D0A",
    ink: "#2C1D04",
  },
};

export const CONSTELLATION_THEMES: Readonly<Record<ThemeMode, ConstellationCanvasTheme>> = {
  dark: {
    canvasBg: "rgba(0, 0, 0, 0)",
    hubs: HUB_ORBS,
    primaryLink: "rgba(168, 244, 255, 0.42)",
    dashedLink: "rgba(255, 196, 56, 0.68)",
    labelInk: "#FFFFFF",
    labelBg: "rgba(12, 16, 38, 0.94)",
    bubbleStroke: "rgba(255, 255, 255, 0.84)",
    bubbleHoverRing: "rgba(255, 255, 255, 0.95)",
    iconGlyphLight: "#FFFFFF",
    iconGlyphDark: "#1E2342",
  },
  light: {
    canvasBg: "rgba(0, 0, 0, 0)",
    hubs: HUB_ORBS,
    primaryLink: "rgba(44, 72, 138, 0.36)",
    dashedLink: "rgba(199, 125, 10, 0.72)",
    labelInk: "#161B38",
    labelBg: "rgba(255, 255, 255, 0.96)",
    bubbleStroke: "rgba(255, 255, 255, 0.94)",
    bubbleHoverRing: "rgba(30, 35, 66, 0.65)",
    iconGlyphLight: "#FFFFFF",
    iconGlyphDark: "#1E2342",
  },
};

const LIGHT_BRAND_HEXES: ReadonlySet<string> = new Set(["FF90E8", "FFC438", "FFE082"]);

export const CONSTELLATION_SPARKLE_COLORS = ["#FFD94A", "#FF9EC9", "#A8F4FF", "#D8B4FF", "#FFF7D6"] as const;

export function getConstellationTheme(mode: ThemeMode): ConstellationCanvasTheme {
  return CONSTELLATION_THEMES[mode];
}

export function resolveBrandBubbleColors(
  hex: string,
  theme: ConstellationCanvasTheme,
): { readonly fill: string; readonly glyph: string } {
  const normalized = hex.toUpperCase();
  const isVeryDark = normalized === "000000" || normalized === "181717";
  const fill = isVeryDark ? "#2D3250" : `#${normalized}`;
  const glyph = LIGHT_BRAND_HEXES.has(normalized) ? theme.iconGlyphDark : theme.iconGlyphLight;
  return { fill, glyph };
}
