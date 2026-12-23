import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ANIMATION_PRESET_NAMES, isAnimationPresetName } from "../src/tokens/animationPresets";
import { isBrandGlyphId, isLibraryBrandIcon, resolveBrandIconAsset } from "../src/tokens/brandIcons";
import { CANDY_STAR_ORDER, CANDY_XP_STAR_SWATCHES, resolveCandyStarSwatch } from "../src/tokens/candyShapes";
import { resolveFancyBorderPalette } from "../src/tokens/fancyBorderStyle";

describe("tokens: candyShapes, brandIcons, fancyBorder, and animationPresets", () => {
  it("resolves all 7 official character palette star swatches exhaustively", () => {
    expect(CANDY_XP_STAR_SWATCHES).toHaveLength(7);
    expect(CANDY_STAR_ORDER).toEqual(["pink", "rose", "sky", "blue", "green", "gold", "cyan"]);
    expect(resolveCandyStarSwatch("sky").hexLabel).toBe("#3BB5E8");

    for (const swatch of CANDY_XP_STAR_SWATCHES) {
      expect(resolveCandyStarSwatch(swatch.id)).toEqual(swatch);
      expect(swatch.fillVar.startsWith("var(--candy-swatch-")).toBe(true);
    }
  });

  it("maps every registered brand glyph to an existing sanitized SVG asset on disk", () => {
    const sampleBrands = [
      "twitch",
      "discord",
      "youtube",
      "tiktok",
      "telegram",
      "bluesky",
      "x",
      "furaffinity",
      "vrchat",
      "hp",
      "samsung",
      "wobkey",
      "fifine",
      "divoom",
    ];
    for (const id of sampleBrands) {
      expect(isBrandGlyphId(id)).toBe(true);
      const asset = resolveBrandIconAsset(id);
      expect(asset).toBeDefined();
      expect(asset?.startsWith(`/icons/brands/${id}.`)).toBe(true);
      expect(asset?.slice(-4)).toBe(".svg");
      expect(existsSync(path.join("public", asset ?? ""))).toBe(true);
    }

    expect(isLibraryBrandIcon("twitch")).toBe(true);
    expect(isLibraryBrandIcon("wobkey")).toBe(false);
    expect(isBrandGlyphId("custom")).toBe(false);
    expect(resolveBrandIconAsset("generic")).toBeUndefined();
  });

  it("maps semantic border color tuples to deterministic CSS palettes", () => {
    expect(resolveFancyBorderPalette()).toBe("candy");
    expect(resolveFancyBorderPalette(["primary", "secondary", "tertiary"])).toBe("candy");
    expect(resolveFancyBorderPalette(["tertiary", "primary", "secondary"])).toBe("mint");
    expect(resolveFancyBorderPalette(["primary", "tertiary", "secondary"])).toBe("sunset");
    expect(resolveFancyBorderPalette(["secondary", "primary", "tertiary"])).toBe("aurora");
  });

  it("validates all 18 animation presets and verifies sanitized SVG scene layers exist", () => {
    expect(ANIMATION_PRESET_NAMES).toHaveLength(18);
    for (const preset of ANIMATION_PRESET_NAMES) {
      expect(isAnimationPresetName(preset)).toBe(true);
    }
    expect(isAnimationPresetName("unknown-preset")).toBe(false);
    for (const sceneAsset of [
      "/icons/anim/sky-clouds-front.svg",
      "/icons/anim/flag-orb-fr.svg",
      "/icons/anim/candy-star-fill.svg",
    ]) {
      expect(existsSync(path.join("public", sceneAsset))).toBe(true);
    }
  });
});
