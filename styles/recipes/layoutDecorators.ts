import { defineRecipe, defineSlotRecipe } from "@pandacss/dev";

export const shapeDecoratorRecipe = defineRecipe({
  className: "pig-shape-decorator",
  base: {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: "0",
  },
  variants: {
    size: {
      sm: { width: "targetMin", height: "targetMin" },
      md: { width: "thumbSm", height: "thumbSm" },
      lg: { width: "thumbMd", height: "thumbMd" },
      xl: { width: "pedestalMedia", height: "pedestalMedia" },
    },
    tone: {
      primary: { color: "onPrimary" },
      secondary: { color: "onSecondary" },
      tertiary: { color: "onTertiary" },
      accent: { color: "onAccent" },
      surface: { color: "onSurface" },
      candy: { color: "onPrimary" },
      mint: { color: "onTertiary" },
      sunset: { color: "onPrimary" },
      aurora: { color: "onPrimary" },
    },
  },
  defaultVariants: {
    size: "sm",
    tone: "primary",
  },
});

export const bentoDecoratorRecipe = defineSlotRecipe({
  className: "pig-bento-decorator",
  slots: ["root", "tracks", "cell"],
  base: {
    root: {
      display: "flex",
      flexDirection: "column",
      width: "full",
    },
    tracks: {
      display: "grid",
      width: "full",
      listStyle: "none",
      margin: "0",
      padding: "0",
    },
    cell: {
      minWidth: "0",
      display: "flex",
      flexDirection: "column",
    },
  },
  variants: {
    flow: {
      auto: {
        tracks: {
          gridTemplateColumns: "repeat(auto-fit, minmax(15rem, 1fr))",
        },
      },
      dense: {
        tracks: {
          gridTemplateColumns: "repeat(auto-fit, minmax(9rem, 1fr))",
          gridAutoFlow: "dense",
        },
      },
      chips: {
        tracks: {
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
        },
      },
      horizontal: {
        tracks: {
          gridAutoFlow: "column",
          gridAutoColumns: "max-content",
          overflowX: "auto",
        },
      },
    },
    gap: {
      sm: { tracks: { gap: "2" } },
      md: { tracks: { gap: "4" } },
      lg: { tracks: { gap: "6" } },
    },
  },
  defaultVariants: {
    flow: "auto",
    gap: "md",
  },
});
