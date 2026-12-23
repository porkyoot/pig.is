import { describe, expect, test } from "vitest";
import {
  SETUP_CATALOG,
  SETUP_MAP_DAY_SRC,
  SETUP_MAP_NIGHT_SRC,
} from "../src/data/setupCatalog";
import {
  DEFAULT_SETUP_FILTER,
  countItemsByCategory,
  filterSetupItems,
  findSetupItemById,
  wrapGalleryIndex,
} from "../src/domain/setup";
import { isLibraryBrandIcon, resolveBrandIconPath } from "../src/tokens/brandIcons";

describe("setup domain logic", () => {
  test("contains all 19 unique setup items with sanitized URLs and local angles", () => {
    expect(SETUP_CATALOG).toHaveLength(19);
    expect(SETUP_MAP_DAY_SRC).toBe("/images/setup/map/setup-iso-day.webp");
    expect(SETUP_MAP_NIGHT_SRC).toBe("/images/setup/map/setup-iso-night.webp");
    const ids = new Set(SETUP_CATALOG.map((item) => item.id));
    expect(ids.size).toBe(19);
    for (const item of SETUP_CATALOG) {
      expect(item.images.length).toBeGreaterThanOrEqual(3);
      expect(item.productUrl.startsWith("https://")).toBe(true);
      expect(item.productUrl.includes("?")).toBe(false);
    }
  });

  test("filters setup items by category, color, and search query", () => {
    expect(filterSetupItems(SETUP_CATALOG, DEFAULT_SETUP_FILTER)).toHaveLength(19);

    const pinkItems = filterSetupItems(SETUP_CATALOG, {
      category: "all",
      color: "pink",
      query: "",
    });
    expect(pinkItems.map((i) => i.id)).toEqual([
      "etoile-neon-sign",
      "joyreken-usb-hub-7port",
      "exco-mouse-wrist-rest",
      "divoom-timegate",
      "wobkey-zen-65",
    ]);

    const odysseySearch = filterSetupItems(SETUP_CATALOG, {
      category: "compute",
      color: "black",
      query: "Odyssey",
    });
    expect(odysseySearch).toHaveLength(1);
    expect(odysseySearch[0]?.id).toBe("samsung-odyssey-g55t-34");
  });

  test("counts items per category accurately", () => {
    const counts = countItemsByCategory(SETUP_CATALOG);
    expect(counts.all).toBe(19);
    expect(counts.audio).toBe(4);
    expect(counts.peripherals).toBe(5);
    expect(counts.compute).toBe(3);
    expect(counts.mounts_desk).toBe(4);
    expect(counts.decor).toBe(3);
  });

  test("wraps gallery indices cleanly in both directions", () => {
    expect(wrapGalleryIndex(0, -1, 3)).toBe(2);
    expect(wrapGalleryIndex(2, 1, 3)).toBe(0);
    expect(wrapGalleryIndex(1, 1, 3)).toBe(2);
    expect(wrapGalleryIndex(0, 1, 0)).toBe(0);
  });

  test("finds setup items by id or returns undefined", () => {
    expect(findSetupItemById(SETUP_CATALOG, "wobkey-zen-65")?.brand).toBe("WOBKEY");
    expect(findSetupItemById(SETUP_CATALOG, "nonexistent")).toBeUndefined();
    expect(findSetupItemById(SETUP_CATALOG, null)).toBeUndefined();
  });

  test("resolves standalone library brand icons first and fallback paths only when missing", () => {
    expect(isLibraryBrandIcon("hp")).toBe(true);
    expect(isLibraryBrandIcon("samsung")).toBe(true);
    expect(isLibraryBrandIcon("nvidia")).toBe(true);
    expect(isLibraryBrandIcon("usb")).toBe(true);
    expect(resolveBrandIconPath("samsung")?.length).toBeGreaterThan(10);

    expect(isLibraryBrandIcon("wobkey")).toBe(false);
    expect(resolveBrandIconPath("wobkey")?.length).toBeGreaterThan(10);

    expect(resolveBrandIconPath("generic")).toBeUndefined();
    expect(resolveBrandIconPath("custom")).toBeUndefined();
  });
});
