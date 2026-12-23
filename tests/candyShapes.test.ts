import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { resolveAnimationPresetGlyph } from "../src/tokens/animationPresets";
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

  it("switches animation preset glyphs between idle and active states", () => {
    expect(resolveAnimationPresetGlyph("celestial-sky", false)).toBe("wb_sunny");
    expect(resolveAnimationPresetGlyph("celestial-sky", true)).toBe("nights_stay");
    expect(resolveAnimationPresetGlyph("aurora-waves", false)).toBe("spa");
    expect(resolveAnimationPresetGlyph("aurora-waves", true)).toBe("bolt");
  });
});
