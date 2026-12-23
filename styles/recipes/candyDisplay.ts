import { defineSlotRecipe } from "@pandacss/dev";

export const colorStarsRecipe = defineSlotRecipe({
  className: "candy-color-stars",
  slots: ["list", "item", "star", "label"],
  base: {
    list: {
      display: "inline-flex",
      flexWrap: "wrap",
      alignItems: "flex-end",
      paddingBlock: "1",
      paddingInline: "0",
      margin: "0",
      listStyle: "none",
    },
    item: {
      position: "relative",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      transitionProperty: "transform",
      transitionDuration: "short",
      transitionTimingFunction: "springSpatialFast",
    },
    star: {
      display: "block",
      flexShrink: "0",
    },
    label: {
      marginBlockStart: "1",
      paddingInline: "2",
      paddingBlock: "1",
      borderRadius: "full",
      backgroundColor: "surfaceContainerLow",
      color: "onSurface",
      borderWidth: "hairline",
      borderStyle: "solid",
      borderColor: "outlineVariant",
      fontFamily: "mono",
      textStyle: "label",
    },
  },
  variants: {
    variant: {
      compact: {
        star: {
          width: "starCompact",
          height: "starCompact",
        },
      },
      labeled: {
        list: {
          gap: "3",
        },
        item: {
          width: "starLabeled",
        },
        star: {
          width: "starLabeled",
          height: "starLabeled",
        },
      },
    },
  },
  defaultVariants: {
    variant: "labeled",
  },
});

export const windowCardRecipe = defineSlotRecipe({
  className: "candy-window-card",
  slots: ["root", "titlebar", "titleGroup", "titleIcon", "titleText", "subtitle", "body"],
  base: {
    root: {
      borderRadius: "extraLarge",
      overflow: "hidden",
      borderWidth: "thick",
      borderStyle: "solid",
      borderColor: "outlineVariant",
    },
    titlebar: {
      width: "full",
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "3",
      paddingInline: "6",
      paddingBlock: "3",
      borderBlockEndWidth: "thick",
      borderBlockEndStyle: "solid",
      borderBlockEndColor: "outlineVariant",
    },
    titleGroup: {
      display: "flex",
      alignItems: "center",
      gap: "3",
    },
    titleIcon: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      width: "iconLg",
      height: "iconLg",
      borderRadius: "medium",
      backgroundColor: "surface",
      color: "primary",
      boxShadow: "elevation.level1",
    },
    titleText: {
      margin: "0",
      textStyle: "titleEmphasized",
    },
    subtitle: {
      margin: "0",
      fontFamily: "mono",
      textStyle: "label",
    },
    body: {
      padding: "6",
      color: "onSurface",
    },
  },
  variants: {
    tone: {
      primary: {
        titlebar: { backgroundColor: "primaryContainer", color: "onPrimaryContainer" },
      },
      secondary: {
        titlebar: { backgroundColor: "secondaryContainer", color: "onSecondaryContainer" },
      },
      tertiary: {
        titlebar: { backgroundColor: "tertiaryContainer", color: "onTertiaryContainer" },
      },
      accent: {
        titlebar: { backgroundColor: "accentContainer", color: "onAccentContainer" },
      },
    },
  },
  defaultVariants: {
    tone: "primary",
  },
});
