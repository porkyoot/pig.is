import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import {
  BILINGUAL_SETUP_CATALOG,
  getLocalizedSetupCatalog,
  SETUP_MAP_DAY_SRC,
  SETUP_MAP_NIGHT_SRC,
} from "../src/config/siteCatalog";
import {
  countItemsByCategory,
  DEFAULT_SETUP_FILTER,
  filterSetupItems,
  findSetupItemById,
  wrapGalleryIndex,
} from "../src/domain/setup";

describe("bilingual setup catalog and domain logic", () => {
  test("translates all 23 setup items across French and English with existing local images", () => {
    const enCatalog = getLocalizedSetupCatalog("en");
    const frCatalog = getLocalizedSetupCatalog("fr");

    expect(BILINGUAL_SETUP_CATALOG).toHaveLength(23);
    expect(enCatalog).toHaveLength(23);
    expect(frCatalog).toHaveLength(23);
    expect(existsSync(path.resolve(`public${SETUP_MAP_DAY_SRC}`))).toBe(true);
    expect(existsSync(path.resolve(`public${SETUP_MAP_NIGHT_SRC}`))).toBe(true);

    for (let i = 0; i < BILINGUAL_SETUP_CATALOG.length; i += 1) {
      const bi = BILINGUAL_SETUP_CATALOG[i];
      if (bi === undefined) {
        continue;
      }
      expect(bi.name.fr).not.toBe(bi.name.en);
      expect(bi.features.fr.length).toBe(bi.features.en.length);
      expect(bi.productUrl.startsWith("https://")).toBe(true);
      expect(bi.productUrl.includes("?")).toBe(false);
      for (const img of bi.images) {
        expect(existsSync(path.resolve(`public${img}`))).toBe(true);
      }
    }
  });

  test("filters localized items in both French and English queries", () => {
    const frItems = getLocalizedSetupCatalog("fr");
    const enItems = getLocalizedSetupCatalog("en");

    expect(filterSetupItems(enItems, DEFAULT_SETUP_FILTER)).toHaveLength(23);
    expect(filterSetupItems(enItems, { category: "all", color: "all", query: "   " })).toHaveLength(23);
    expect(
      filterSetupItems(frItems, { category: "peripherals", color: "pink", query: "  Clavier  " }).map(
        (i) => i.id,
      ),
    ).toEqual(["wobkey-zen-65"]);
    expect(filterSetupItems(enItems, { category: "all", color: "all", query: "power4" })).toHaveLength(0);
    expect(
      filterSetupItems(enItems, { category: "displays", color: "black", query: "Odyssey" }).map((i) => i.id),
    ).toEqual(["samsung-odyssey-g55t-34"]);
  });

  test("counts categories, wraps indices, and looks up items by id", () => {
    const counts = countItemsByCategory(getLocalizedSetupCatalog("en"));
    expect(counts).toEqual({
      all: 23,
      vr: 4,
      audio: 4,
      peripherals: 5,
      compute: 1,
      displays: 2,
      mounts_desk: 4,
      decor: 3,
    });

    expect(wrapGalleryIndex(0, -1, 3)).toBe(2);
    expect(wrapGalleryIndex(2, 1, 3)).toBe(0);
    expect(wrapGalleryIndex(0, 1, 0)).toBe(0);

    const catalog = getLocalizedSetupCatalog("fr");
    expect(findSetupItemById(catalog, "wobkey-zen-65")?.brand).toBe("WOBKEY");
    expect(findSetupItemById(catalog, "missing")).toBeUndefined();
    expect(findSetupItemById(catalog, null)).toBeUndefined();
  });
});
