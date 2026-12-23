import { defineRecipe } from "@pandacss/dev";

export const iconRecipe = defineRecipe({
  className: "pig-icon",
  base: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    lineHeight: "none",
    userSelect: "none",
    flexShrink: "0",
    transitionProperty: "color, opacity",
    transitionDuration: "short",
    transitionTimingFunction: "springEffectsFast",
  },
  variants: {
    size: {
      xs: { fontSize: "iconXs", width: "iconXs", height: "iconXs" },
      sm: { fontSize: "iconSm", width: "iconSm", height: "iconSm" },
      md: { fontSize: "iconMd", width: "iconMd", height: "iconMd" },
      lg: { fontSize: "iconLg", width: "iconLg", height: "iconLg" },
      xl: { fontSize: "iconXl", width: "iconXl", height: "iconXl" },
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export const badgeRecipe = defineRecipe({
  className: "pig-badge",
  base: {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    whiteSpace: "nowrap",
  },
  variants: {
    tone: {
      primary: {},
      secondary: {},
      tertiary: {},
      accent: {},
      error: {},
      surface: {},
    },
    variant: {
      solid: {},
      glass: {},
    },
    interactive: {
      true: {
        cursor: "pointer",
        transitionProperty: "transform",
        transitionDuration: "short",
        transitionTimingFunction: "springSpatialFast",
        _hover: { transform: "scale(1.12)" },
      },
      false: {},
    },
    pulsing: {
      true: {},
      false: {},
    },
  },
  defaultVariants: {
    tone: "secondary",
    variant: "solid",
    interactive: false,
    pulsing: false,
  },
});

export const chipRecipe = defineRecipe({
  className: "pig-chip",
  base: {
    display: "inline-flex",
    alignItems: "center",
    verticalAlign: "middle",
  },
  variants: {
    selected: {
      true: {},
      false: {},
    },
    tone: {
      default: {},
      primary: {},
      secondary: {},
      tertiary: {},
      accent: {},
    },
  },
  defaultVariants: {
    selected: false,
    tone: "default",
  },
});

export const cardRecipe = defineRecipe({
  className: "pig-card",
  base: {
    display: "flex",
    flexDirection: "column",
    width: "full",
    borderRadius: "extraLarge",
    overflow: "hidden",
    transitionProperty: "transform",
    transitionDuration: "medium",
    transitionTimingFunction: "springSpatialDefault",
  },
  variants: {
    variant: {
      elevated: {
        color: "onSurface",
        borderWidth: "hairline",
        borderStyle: "solid",
        borderColor: "outlineVariant",
      },
      filled: {
        color: "onSurface",
      },
      outlined: {
        color: "onSurface",
        borderWidth: "hairline",
        borderStyle: "solid",
        borderColor: "outline",
      },
      glass: {
        color: "onSurface",
        borderWidth: "thick",
        borderStyle: "solid",
        borderColor: "outlineVariant",
        boxShadow: "elevation.level2",
      },
    },
    interactive: {
      true: {
        cursor: "pointer",
        _hover: { transform: "translateY(-0.1875rem)", borderColor: "primary" },
      },
      false: {},
    },
  },
  defaultVariants: {
    variant: "elevated",
    interactive: false,
  },
});
