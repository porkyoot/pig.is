import { defineSlotRecipe } from "@pandacss/dev";

export const nightSkyRecipe = defineSlotRecipe({
  className: "night-sky",
  slots: ["root", "layer", "svgLayer", "starNode", "constellationLine", "content"],
  base: {
    root: {
      position: "relative",
      width: "full",
      minHeight: "viewportFull",
      isolation: "isolate",
      overflow: "hidden",
      backgroundColor: "surfaceDim",
      color: "onSurface",
    },
    layer: {
      position: "absolute",
      inset: "0",
      width: "full",
      height: "full",
      pointerEvents: "none",
      zIndex: "base",
      display: "block",
    },
    svgLayer: {
      position: "absolute",
      inset: "0",
      width: "full",
      height: "full",
      pointerEvents: "none",
      zIndex: "base",
      display: "block",
    },
    starNode: {
      pointerEvents: "none",
    },
    constellationLine: {
      pointerEvents: "none",
    },
    content: {
      position: "relative",
      zIndex: "hotspot",
      width: "full",
      minHeight: "viewportFull",
    },
  },
  variants: {
    mode: {
      night: {
        root: {
          backgroundColor: "inverseSurface",
          color: "inverseOnSurface",
        },
      },
      morning: {
        root: {
          backgroundColor: "surfaceContainerLow",
          color: "onSurface",
        },
      },
    },
    backdrop: {
      absolute: {
        layer: { position: "absolute" },
        svgLayer: { position: "absolute" },
      },
      fixed: {
        layer: { position: "fixed" },
        svgLayer: { position: "fixed" },
      },
    },
    layerOnly: {
      true: {
        root: {
          position: "absolute",
          inset: "0",
          minHeight: "0",
          pointerEvents: "none",
          zIndex: "base",
        },
      },
      false: {},
    },
  },
  defaultVariants: {
    mode: "night",
    backdrop: "fixed",
    layerOnly: false,
  },
});

export const nightSkyControlsRecipe = defineSlotRecipe({
  className: "night-sky-controls",
  slots: [
    "anchor",
    "panel",
    "header",
    "title",
    "toggleButton",
    "body",
    "section",
    "sectionLabel",
    "modeRow",
    "modeButton",
    "sliderRow",
    "featureList",
    "featureRow",
  ],
  base: {
    anchor: {
      position: "fixed",
      right: "4",
      bottom: "4",
      zIndex: "modal",
      maxWidth: "full",
    },
    panel: {
      borderRadius: "extraLarge",
      borderWidth: "hairline",
      borderStyle: "solid",
      padding: "4",
      display: "flex",
      flexDirection: "column",
      gap: "3",
    },
    header: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "2",
    },
    title: {
      margin: "0",
      textStyle: "title",
    },
    toggleButton: {
      minWidth: "targetMin",
      minHeight: "targetMin",
      paddingInline: "3",
      borderRadius: "full",
      borderWidth: "hairline",
      borderStyle: "solid",
      borderColor: "outlineVariant",
      backgroundColor: "transparent",
      color: "inherit",
      textStyle: "labelEmphasized",
      cursor: "pointer",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
    },
    body: {
      display: "flex",
      flexDirection: "column",
      gap: "3",
    },
    section: {
      display: "flex",
      flexDirection: "column",
      gap: "2",
    },
    sectionLabel: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      textStyle: "labelEmphasized",
    },
    modeRow: {
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      gap: "2",
    },
    modeButton: {
      minHeight: "targetMin",
      paddingInline: "3",
      borderRadius: "full",
      borderWidth: "hairline",
      borderStyle: "solid",
      borderColor: "outlineVariant",
      backgroundColor: "transparent",
      color: "inherit",
      textStyle: "labelEmphasized",
      cursor: "pointer",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      transitionProperty: "background-color, border-color, color",
      transitionDuration: "short",
      transitionTimingFunction: "springEffectsFast",
    },
    sliderRow: {
      display: "flex",
      alignItems: "center",
      gap: "2",
    },
    featureList: {
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      gap: "2",
    },
    featureRow: {
      display: "flex",
      alignItems: "center",
      gap: "2",
      minHeight: "targetMin",
      paddingInline: "2",
      borderRadius: "medium",
      textStyle: "label",
      cursor: "pointer",
    },
  },
  variants: {
    activeMode: {
      night: {},
      morning: {},
    },
  },
  defaultVariants: {
    activeMode: "night",
  },
});
