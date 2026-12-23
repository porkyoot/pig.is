import { defineRecipe } from "@pandacss/dev";

export const typographyRecipe = defineRecipe({
  className: "pig-typo",
  base: {
    margin: "0",
  },
  variants: {
    role: {
      display: {
        fontFamily: "display",
        textStyle: "display",
        color: "onSurface",
      },
      displayRainbow: {
        fontFamily: "display",
        textStyle: "displayEmphasized",
        paddingInlineEnd: "1",
      },
      headline: {
        fontFamily: "heading",
        textStyle: "headlineEmphasized",
        color: "onSurface",
      },
      title: {
        fontFamily: "heading",
        textStyle: "titleEmphasized",
        color: "onSurface",
      },
      body: {
        fontFamily: "body",
        textStyle: "body",
        color: "onSurface",
      },
      label: {
        fontFamily: "body",
        textStyle: "label",
        color: "onSurfaceVariant",
      },
      mono: {
        fontFamily: "mono",
        textStyle: "label",
        color: "onSurfaceVariant",
      },
    },
  },
  defaultVariants: {
    role: "body",
  },
});
