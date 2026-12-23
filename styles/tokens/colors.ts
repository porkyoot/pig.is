import { defineSemanticTokens } from "@pandacss/dev";

const modeColor = (light: string, dark: string) => ({
  value: {
    base: light,
    _osDark: dark,
    _light: light,
    _dark: dark,
  },
});

export const semanticColors = defineSemanticTokens.colors({
  transparent: { value: "transparent" },

  /* Surfaces & Neutrals (Zero #000000 / #FFFFFF) */
  background: modeColor("#FAF4F9", "#1F1B33"),
  onBackground: modeColor("#241B35", "#FAF4F9"),
  surface: modeColor("#FAF4F9", "#1F1B33"),
  surfaceDim: modeColor("#DDD9EE", "#181529"),
  surfaceBright: modeColor("#FDF9FC", "#3E3760"),
  surfaceContainerLowest: modeColor("#FDF9FC", "#141122"),
  surfaceContainerLow: modeColor("#F4F7FC", "#24203B"),
  surfaceContainer: modeColor("#F0EFFC", "#2A2544"),
  surfaceContainerHigh: modeColor("#EAE7F7", "#302A4C"),
  surfaceContainerHighest: modeColor("#E3E0F3", "#373156"),
  onSurface: modeColor("#241B35", "#FAF4F9"),
  surfaceVariant: modeColor("#EAE7F7", "#302A4C"),
  onSurfaceVariant: modeColor("#4E4466", "#CFC6E3"),
  outline: modeColor("#746588", "#9E90B5"),
  outlineVariant: modeColor("#CFC6E3", "#4E4466"),
  inverseSurface: modeColor("#1F1B33", "#FAF4F9"),
  inverseOnSurface: modeColor("#FAF4F9", "#241B35"),
  inversePrimary: modeColor("#F49EC3", "#A8325D"),
  scrim: modeColor("#0D0A17", "#0D0A17"),
  shadow: modeColor("#0D0A17", "#0D0A17"),

  /* Chromatic Roles (CIELAB-balanced & WCAG 2.1 AA/AAA verified) */
  primary: modeColor("#A8325D", "#F49EC3"),
  onPrimary: modeColor("#FDF7FA", "#3B091E"),
  primaryContainer: modeColor("#FAD4E5", "#7D2045"),
  onPrimaryContainer: modeColor("#3B091E", "#FAD4E5"),

  secondary: modeColor("#0A61AE", "#3BB5E8"),
  onSecondary: modeColor("#F5FAFD", "#062038"),
  secondaryContainer: modeColor("#A8F4FF", "#124B82"),
  onSecondaryContainer: modeColor("#072947", "#A8F4FF"),

  tertiary: modeColor("#246E1F", "#75C968"),
  onTertiary: modeColor("#F5FCF4", "#092608"),
  tertiaryContainer: modeColor("#C2F2B8", "#1C5418"),
  onTertiaryContainer: modeColor("#0B2E09", "#C2F2B8"),

  accent: modeColor("#885501", "#FFC438"),
  onAccent: modeColor("#FDF9F2", "#332004"),
  accentContainer: modeColor("#FFE29E", "#6E4403"),
  onAccentContainer: modeColor("#332004", "#FFE29E"),

  error: modeColor("#B31B25", "#FFB4AE"),
  onError: modeColor("#FDF7F7", "#4F090F"),
  errorContainer: modeColor("#FFDAD7", "#7D1119"),
  onErrorContainer: modeColor("#41060B", "#FFDAD7"),

  /* Glassmorphism Composite Tokens */
  glassSurface: modeColor("rgba(240, 239, 252, 0.84)", "rgba(42, 37, 68, 0.78)"),
  glassBorder: modeColor("rgba(116, 101, 136, 0.32)", "rgba(158, 144, 181, 0.34)"),
});
