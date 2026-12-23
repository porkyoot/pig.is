import { defineConfig } from "@pandacss/dev";
import { buttonRecipe, socialHaloRecipe } from "./styles/recipes/candyControls";
import { colorStarsRecipe, windowCardRecipe } from "./styles/recipes/candyDisplay";
import { candyXpTaskbarRecipe } from "./styles/recipes/candyTaskbar";
import { fancyBorderRecipe, splitChipRecipe, switchControlRecipe } from "./styles/recipes/decorators";
import { bentoDecoratorRecipe, shapeDecoratorRecipe } from "./styles/recipes/layoutDecorators";
import { badgeRecipe, cardRecipe, chipRecipe, iconRecipe } from "./styles/recipes/m3e";
import { nightSkyControlsRecipe, nightSkyRecipe } from "./styles/recipes/nightSky";
import {
  setupDetailDialogRecipe,
  setupHotspotSlotRecipe,
  setupMapLayoutRecipe,
} from "./styles/recipes/setup";
import { typographyRecipe } from "./styles/recipes/typography";
import { semanticColors } from "./styles/tokens/colors";

export default defineConfig({
  presets: ["@pandacss/preset-base"],
  preflight: true,
  strictTokens: true,
  strictPropertyValues: true,
  staticCss: {
    recipes: "*",
  },
  include: ["./src/**/*.{ts,tsx,astro}", "./.storybook/**/*.{ts,tsx}"],
  exclude: [],
  outdir: "styled-system",
  conditions: {
    extend: {
      light: "[data-theme=light] &, .light &",
      dark: "[data-theme=dark] &, .dark &",
      cozy: "[data-vibe=cozy] &, :root:not([data-vibe=gremlin]) &",
      gremlin: "[data-vibe=gremlin] &",
      hover: "&:is(:hover, [data-hover])",
      focusVisible: "&:is(:focus-visible, [data-focus-visible])",
    },
  },
  theme: {
    keyframes: {
      fancyBorderShine: {
        "0%": { transform: "translate3d(-25%, -25%, 0)" },
        "50%": { transform: "translate3d(25%, 25%, 0)" },
        "100%": { transform: "translate3d(-25%, -25%, 0)" },
      },
      fancyBorderDropGlow: {
        "0%": { backgroundPosition: "-100% center" },
        "100%": { backgroundPosition: "100% center" },
      },
      starTwinkle: {
        "0%, 100%": { opacity: "0.78", transform: "scale(0.92)" },
        "50%": { opacity: "1", transform: "scale(1.06)" },
      },
      constellationLinePulse: {
        "0%, 100%": { opacity: "0.52" },
        "50%": { opacity: "0.88" },
      },
    },
    slotRecipes: {
      fancyBorder: fancyBorderRecipe,
      switchControl: switchControlRecipe,
      splitChip: splitChipRecipe,
      bentoDecorator: bentoDecoratorRecipe,
      socialHalo: socialHaloRecipe,
      colorStars: colorStarsRecipe,
      windowCard: windowCardRecipe,
      candyXpTaskbar: candyXpTaskbarRecipe,
      setupDetailDialog: setupDetailDialogRecipe,
      nightSky: nightSkyRecipe,
      nightSkyControls: nightSkyControlsRecipe,
    },
    recipes: {
      icon: iconRecipe,
      badge: badgeRecipe,
      button: buttonRecipe,
      chip: chipRecipe,
      card: cardRecipe,
      shapeDecorator: shapeDecoratorRecipe,
      setupHotspotSlot: setupHotspotSlotRecipe,
      setupMapLayout: setupMapLayoutRecipe,
      typography: typographyRecipe,
    },
    tokens: {
      spacing: {
        0: { value: "0" },
        1: { value: "0.25rem" },
        2: { value: "0.5rem" },
        3: { value: "0.75rem" },
        4: { value: "1rem" },
        5: { value: "1.25rem" },
        6: { value: "1.5rem" },
        8: { value: "2rem" },
        12: { value: "3rem" },
        targetMin: { value: "3rem" },
      },
      sizes: {
        0: { value: "0" },
        2: { value: "0.5rem" },
        hotspotPin: { value: "1.5rem" },
        hotspotDot: { value: "2rem" },
        full: { value: "100%" },
        viewportFull: { value: "100dvh" },
        targetMin: { value: "3rem" },
        iconXs: { value: "0.875rem" },
        iconSm: { value: "1.125rem" },
        iconMd: { value: "1.5rem" },
        iconLg: { value: "2rem" },
        iconXl: { value: "2.5rem" },
        thumbSm: { value: "4rem" },
        thumbMd: { value: "5.5rem" },
        starCompact: { value: "3.5rem" },
        starLabeled: { value: "5rem" },
        badgeCounter: { value: "1.5rem" },
        badgeDot: { value: "0.75rem" },
        pedestalMedia: { value: "12rem" },
        switchTrackMd: { value: "3.25rem" },
        switchHeightMd: { value: "2rem" },
        switchHandleMd: { value: "1.5rem" },
        switchTrackLg: { value: "5.25rem" },
        switchHeightLg: { value: "2.75rem" },
        switchHandleLg: { value: "2.25rem" },
        cardMedia: { value: "13rem" },
        galleryStage: { value: "22rem" },
        dialogMax: { value: "62rem" },
        contentMax: { value: "74rem" },
        proseMax: { value: "68ch" },
      },
      fontSizes: {
        iconXs: { value: "0.875rem" },
        iconSm: { value: "1.125rem" },
        iconMd: { value: "1.5rem" },
        iconLg: { value: "2rem" },
        iconXl: { value: "2.5rem" },
      },
      lineHeights: {
        none: { value: "1" },
      },
      borderWidths: {
        hairline: { value: "1px" },
        thick: { value: "2px" },
      },
      zIndex: {
        base: { value: "1" },
        hotspot: { value: "10" },
        hotspotActive: { value: "20" },
        toast: { value: "30" },
        modal: { value: "50" },
      },
      radii: {
        none: { value: "0" },
        extraSmall: { value: "0.25rem" },
        small: { value: "0.5rem" },
        medium: { value: "0.75rem" },
        large: { value: "1rem" },
        extraLarge: { value: "1.75rem" },
        extraExtraLarge: { value: "2.25rem" },
        full: { value: "9999px" },
      },
      shadows: {
        elevation: {
          level0: { value: "none" },
          level1: { value: "0 1px 2px 0 rgba(13, 10, 23, 0.14), 0 1px 3px 1px rgba(13, 10, 23, 0.08)" },
          level2: { value: "0 1px 2px 0 rgba(13, 10, 23, 0.18), 0 2px 6px 2px rgba(13, 10, 23, 0.1)" },
          level3: { value: "0 4px 8px 3px rgba(13, 10, 23, 0.12), 0 1px 3px 0 rgba(13, 10, 23, 0.2)" },
          level4: { value: "0 6px 10px 4px rgba(13, 10, 23, 0.14), 0 2px 3px 0 rgba(13, 10, 23, 0.22)" },
          level5: { value: "0 8px 12px 6px rgba(13, 10, 23, 0.16), 0 4px 4px 0 rgba(13, 10, 23, 0.24)" },
        },
      },
      easings: {
        linear: { value: "linear" },
        springSpatialFast: { value: "cubic-bezier(0.38, 1.21, 0.22, 1)" },
        springSpatialDefault: { value: "cubic-bezier(0.3, 1.15, 0.2, 1)" },
        springSpatialSlow: { value: "cubic-bezier(0.24, 1.1, 0.18, 1)" },
        springEffectsFast: { value: "cubic-bezier(0.31, 0.94, 0.34, 1)" },
        springEffectsDefault: { value: "cubic-bezier(0.34, 0.88, 0.34, 1)" },
        springEffectsSlow: { value: "cubic-bezier(0.34, 0.8, 0.34, 1)" },
      },
      durations: {
        short: { value: "150ms" },
        medium: { value: "250ms" },
        long: { value: "400ms" },
        shineFast: { value: "3s" },
        shineSlow: { value: "8s" },
      },
      opacity: {
        0: { value: "0" },
        1: { value: "1" },
        disabled: { value: "0.45" },
      },
      fonts: {
        display: {
          value: "'Pacifico', cursive, sans-serif",
        },
        heading: {
          value: "'Sniglet', ui-rounded, 'Hiragino Maru Gothic ProN', system-ui, sans-serif",
        },
        body: {
          value:
            "'Boogaloo', ui-rounded, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        },
        mono: {
          value:
            "'Recursive Variable', 'Recursive', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
        },
        spec: {
          value:
            "'Recursive Variable', 'Recursive', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
        },
      },
    },
    semanticTokens: {
      colors: semanticColors,
    },
    textStyles: {
      display: {
        value: { fontFamily: "display", fontSize: "2.75rem", lineHeight: "1.2", fontWeight: "400" },
      },
      displayEmphasized: {
        value: { fontFamily: "display", fontSize: "2.75rem", lineHeight: "1.2", fontWeight: "400" },
      },
      headline: {
        value: { fontFamily: "heading", fontSize: "1.75rem", lineHeight: "1.25", fontWeight: "400" },
      },
      headlineEmphasized: {
        value: { fontFamily: "heading", fontSize: "1.75rem", lineHeight: "1.25", fontWeight: "800" },
      },
      title: { value: { fontFamily: "heading", fontSize: "1.25rem", lineHeight: "1.3", fontWeight: "400" } },
      titleEmphasized: {
        value: { fontFamily: "heading", fontSize: "1.25rem", lineHeight: "1.3", fontWeight: "800" },
      },
      body: { value: { fontFamily: "body", fontSize: "1.0625rem", lineHeight: "1.5", fontWeight: "400" } },
      label: { value: { fontFamily: "body", fontSize: "0.95rem", lineHeight: "1.35", fontWeight: "400" } },
      labelEmphasized: {
        value: { fontFamily: "body", fontSize: "0.95rem", lineHeight: "1.35", fontWeight: "400" },
      },
    },
  },
});
