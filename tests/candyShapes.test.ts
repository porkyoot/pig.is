import { describe, expect, it } from "vitest";
import { resolveBrandIconPath } from "../src/tokens/brandIcons";
import {
  buildCookieBadgeSvg,
  buildStarSwatchSvg,
  CANDY_XP_STAR_SWATCHES,
  resolveCandyStarSwatch,
  syncCandyShapeHost,
  type CandyShapeHost,
} from "../src/tokens/candyShapes";

function createFakeHost() {
  const attrs = new Map<string, string>();
  const inserted: string[] = [];
  let replaceCount = 0;

  const host: CandyShapeHost = {
    getAttribute: (name) => attrs.get(name) ?? null,
    setAttribute: (name, value) => {
      attrs.set(name, value);
    },
    replaceChildren: () => {
      replaceCount += 1;
      inserted.length = 0;
    },
    insertAdjacentHTML: (_pos, html) => {
      inserted.push(html);
    },
  };

  return { host, inserted, getReplaceCount: () => replaceCount };
}

describe("candyShapes", () => {
  it("resolves all 6 Candy XP star swatches with semantic fill variables", () => {
    expect(CANDY_XP_STAR_SWATCHES).toHaveLength(6);
    for (const swatch of CANDY_XP_STAR_SWATCHES) {
      expect(resolveCandyStarSwatch(swatch.id)).toEqual(swatch);
      expect(swatch.fillVar.startsWith("var(--candy-swatch-")).toBe(true);
    }
  });

  it("builds unique gradient IDs for cookie badge SVGs", () => {
    const candySvg = buildCookieBadgeSvg("candy", "grad-a");
    const mintSvg = buildCookieBadgeSvg("mint", "grad-b");

    expect(candySvg).toContain('id="grad-a"');
    expect(candySvg).toContain('fill="url(#grad-a)"');
    expect(candySvg).toContain("var(--candy-swatch-rose)");

    expect(mintSvg).toContain('id="grad-b"');
    expect(mintSvg).toContain("var(--candy-swatch-green)");
  });

  it("switches star stroke width between compact and labeled variants", () => {
    const pink = resolveCandyStarSwatch("pink");
    const compactSvg = buildStarSwatchSvg(pink, true);
    const labeledSvg = buildStarSwatchSvg(pink, false);

    expect(compactSvg).toContain('stroke-width="8"');
    expect(labeledSvg).toContain('stroke-width="7"');
    expect(compactSvg).toContain('fill="var(--candy-swatch-pink)"');
  });

  it("syncs markup idempotently into a host element", () => {
    const { host, inserted, getReplaceCount } = createFakeHost();
    const svg = buildCookieBadgeSvg("candy", "grad-idempotent");

    syncCandyShapeHost(null, svg);
    syncCandyShapeHost(host, svg);
    syncCandyShapeHost(host, svg);

    expect(getReplaceCount()).toBe(1);
    expect(inserted).toEqual([svg]);
  });

  it("exposes Discord alongside Twitch in brand icon paths", () => {
    const twitchPath = resolveBrandIconPath("twitch");
    const discordPath = resolveBrandIconPath("discord");

    expect(twitchPath).toMatch(/^M/);
    expect(discordPath).toMatch(/^M/);
    expect(discordPath).not.toBe(twitchPath);
  });
});
