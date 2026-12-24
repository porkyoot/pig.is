import { defineSlotRecipe } from "@pandacss/dev";

export const fancyBorderRecipe = defineSlotRecipe({
  className: "reapti-fancy-border",
  slots: ["root", "ring", "glow", "dropGlow"],
  base: {
    root: {
      position: "relative",
      alignItems: "center",
      justifyContent: "center",
      isolation: "isolate",
      verticalAlign: "middle",
    },
    ring: {
      position: "absolute",
      inset: "0",
      overflow: "hidden",
      pointerEvents: "none",
      zIndex: "hotspot",
      padding: "1",
    },
    glow: {
      position: "absolute",
      inset: "-100%",
      animationName: "fancyBorderShine",
      animationDuration: "shineSlow",
      animationIterationCount: "infinite",
      animationTimingFunction: "linear",
    },
    dropGlow: {
      position: "absolute",
      bottom: "-2",
      left: "0",
      right: "0",
      height: "4",
      zIndex: "base",
      animationName: "fancyBorderDropGlow",
      animationDuration: "shineFast",
      animationIterationCount: "infinite",
      animationTimingFunction: "linear",
      pointerEvents: "none",
    },
  },
  variants: {
    display: {
      inline: { root: { display: "inline-flex" } },
      block: { root: { display: "flex", width: "full" } },
    },
    radius: {
      none: { root: { borderRadius: "none" }, ring: { borderRadius: "none" } },
      extraSmall: { root: { borderRadius: "extraSmall" }, ring: { borderRadius: "extraSmall" } },
      small: { root: { borderRadius: "small" }, ring: { borderRadius: "small" } },
      medium: { root: { borderRadius: "medium" }, ring: { borderRadius: "medium" } },
      large: { root: { borderRadius: "large" }, ring: { borderRadius: "large" } },
      extraLarge: { root: { borderRadius: "extraLarge" }, ring: { borderRadius: "extraLarge" } },
      extraExtraLarge: {
        root: { borderRadius: "extraExtraLarge" },
        ring: { borderRadius: "extraExtraLarge" },
      },
      full: { root: { borderRadius: "full" }, ring: { borderRadius: "full" } },
    },
    paused: {
      true: { ring: { opacity: "0" }, dropGlow: { opacity: "0" } },
      false: { ring: { opacity: "1" }, dropGlow: { opacity: "1" } },
    },
  },
  defaultVariants: {
    display: "inline",
    radius: "full",
    paused: false,
  },
});

export const switchControlRecipe = defineSlotRecipe({
  className: "reapti-switch",
  slots: ["root", "track", "background", "handle", "iconWrap"],
  base: {
    root: {
      position: "relative",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minWidth: "targetMin",
      minHeight: "targetMin",
      padding: "0",
      backgroundColor: "transparent",
      border: "none",
      cursor: "pointer",
    },
    track: {
      position: "relative",
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      borderRadius: "full",
      borderWidth: "thick",
      borderStyle: "solid",
      borderColor: "outline",
      backgroundColor: "surfaceContainerHighest",
      overflow: "hidden",
      transitionProperty: "background-color, border-color",
      transitionDuration: "medium",
      transitionTimingFunction: "springEffectsDefault",
    },
    background: {
      position: "absolute",
      inset: "0",
      pointerEvents: "none",
      zIndex: "base",
    },
    handle: {
      position: "relative",
      zIndex: "hotspot",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: "full",
      backgroundColor: "onSurfaceVariant",
      color: "surface",
      boxShadow: "elevation.level1",
      overflow: "hidden",
      transitionProperty: "transform, width, height",
      transitionDuration: "medium",
      transitionTimingFunction: "springSpatialFast",
    },
    iconWrap: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      width: "full",
      height: "full",
    },
  },
  variants: {
    size: {
      medium: {
        track: { width: "switchTrackMd", height: "switchHeightMd", paddingInline: "1" },
        handle: { width: "switchHandleMd", height: "switchHandleMd" },
      },
      large: {
        track: { width: "switchTrackLg", height: "switchHeightLg", paddingInline: "1" },
        handle: { width: "switchHandleLg", height: "switchHandleLg" },
      },
    },
    checked: {
      true: {
        track: { backgroundColor: "primary", borderColor: "primary" },
        handle: { backgroundColor: "onPrimary", color: "primary" },
      },
      false: {},
    },
    hasBackground: {
      true: {
        track: { backgroundColor: "transparent", borderColor: "outlineVariant" },
      },
      false: {},
    },
    hasCustomHandle: {
      true: {
        handle: { backgroundColor: "transparent", boxShadow: "elevation.level0", overflow: "visible" },
      },
      false: {},
    },
    disabled: {
      true: { root: { opacity: "disabled", cursor: "not-allowed" } },
      false: {},
    },
  },
  compoundVariants: [
    { size: "medium", checked: true, css: { handle: { transform: "translateX(1rem)" } } },
    { size: "large", checked: true, css: { handle: { transform: "translateX(2.25rem)" } } },
  ],
  defaultVariants: {
    size: "medium",
    checked: false,
    hasBackground: false,
    hasCustomHandle: false,
    disabled: false,
  },
});

export const splitChipRecipe = defineSlotRecipe({
  className: "reapti-split-chip",
  slots: ["root", "segment", "link", "divider"],
  base: {
    root: {
      display: "inline-flex",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "center",
      gap: "2",
      maxWidth: "full",
      listStyle: "none",
      margin: "0",
      padding: "0",
    },
    segment: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "2",
      minHeight: "targetMin",
      paddingInline: "4",
      paddingBlock: "1",
      borderRadius: "full",
      backgroundColor: "surfaceContainerHigh",
      color: "onSurface",
      textStyle: "labelEmphasized",
      borderWidth: "hairline",
      borderStyle: "solid",
      borderColor: "outlineVariant",
    },
    link: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "2",
      minHeight: "targetMin",
      color: "inherit",
      textDecoration: "none",
      backgroundColor: "transparent",
      border: "none",
      cursor: "pointer",
      textStyle: "labelEmphasized",
    },
    divider: {
      width: "hairline",
      backgroundColor: "outlineVariant",
      alignSelf: "stretch",
    },
  },
  variants: {
    tone: {
      surface: {},
      primary: { segment: { backgroundColor: "primaryContainer", color: "onPrimaryContainer" } },
      secondary: { segment: { backgroundColor: "secondaryContainer", color: "onSecondaryContainer" } },
      tertiary: { segment: { backgroundColor: "tertiaryContainer", color: "onTertiaryContainer" } },
      accent: { segment: { backgroundColor: "accentContainer", color: "onAccentContainer" } },
    },
  },
  defaultVariants: {
    tone: "surface",
  },
});
