import { afterEach, describe, expect, it, vi } from "vitest";
import type { GumroadAssetItem } from "../src/domain/creative";
import {
  buildJinxxyProductUrl,
  extractJinxxyProductIds,
  formatJinxxyPrice,
  mergeJinxxyCatalog,
} from "../src/domain/jinxxy";
import { loadJinxxyCatalog } from "../src/lib/jinxxyCatalog";

const FALLBACK_CATALOG: readonly GumroadAssetItem[] = [
  {
    id: "woter-shader",
    category: "shader",
    isFree: true,
    priceLabel: "Free / $0+",
    previewImage: "/images/creative/jinxxy-woter-shader.webp",
    gumroadUrl: "https://jinxxy.com/porkyoot/6oDWt",
    title: { fr: "Woter Shaders", en: "Woter Shaders" },
    summary: { fr: "Eau VRChat.", en: "VRChat water." },
    techTags: ["VRChat", "Water"],
  },
];

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Jinxxy domain mapping", () => {
  it("builds safe Jinxxy product URLs and formats PWYW and paid prices", () => {
    expect(buildJinxxyProductUrl("@porkyoot", "gg-mad")).toBe("https://jinxxy.com/porkyoot/gg-mad");
    expect(formatJinxxyPrice({ base_price: 0, pwyw_pricing: true, currency_code: "USD" })).toEqual({
      isFree: true,
      priceLabel: "Free / $0+",
    });
    expect(formatJinxxyPrice({ base_price: 0, pwyw_pricing: false, currency_code: "USD" })).toEqual({
      isFree: true,
      priceLabel: "Free",
    });
    expect(formatJinxxyPrice({ base_price: 500, pwyw_pricing: true, currency_code: "USD" })).toEqual({
      isFree: false,
      priceLabel: "$5.00+",
    });
    expect(formatJinxxyPrice({ base_price: 999, pwyw_pricing: false, currency_code: "EUR" })).toEqual({
      isFree: false,
      priceLabel: "€9.99",
    });
  });

  it("extracts product IDs and merges published products with fallback metadata", () => {
    expect(extractJinxxyProductIds({ results: [{ id: "1" }, { id: "  " }, {}, { id: "2" }] })).toEqual([
      "1",
      "2",
    ]);
    expect(extractJinxxyProductIds(null)).toEqual([]);

    const merged = mergeJinxxyCatalog(
      [
        {
          id: "1",
          name: "Woter Shaders",
          url: "6oDWt",
          base_price: 250,
          pwyw_pricing: true,
          currency_code: "USD",
          visibility: "PUBLISHED",
        },
        {
          id: "2",
          name: "Brand New Shader",
          url: "new-shader",
          base_price: 0,
          pwyw_pricing: true,
          currency_code: "USD",
          category: "shaders",
          tags: ["vrchat", "whormhole"],
          visibility: "PUBLISHED",
        },
        {
          id: "3",
          name: "Hidden Draft",
          url: "draft",
          visibility: "UNPUBLISHED",
        },
      ],
      { creatorHandle: "porkyoot", fallbackCatalog: FALLBACK_CATALOG },
    );

    expect(merged).toHaveLength(2);
    expect(merged[0]).toMatchObject({
      id: "woter-shader",
      priceLabel: "$2.50+",
      isFree: false,
      previewImage: "/images/creative/jinxxy-woter-shader.webp",
    });
    expect(merged[1]).toMatchObject({
      id: "jinxxy-new-shader",
      category: "shader",
      isFree: true,
      priceLabel: "Free / $0+",
      gumroadUrl: "https://jinxxy.com/porkyoot/new-shader",
      techTags: ["VRChat", "Wormhole"],
    });
  });

  it("falls back to static catalog when no valid published items are returned", () => {
    const merged = mergeJinxxyCatalog([{ id: "x", name: "Draft", url: "d", visibility: "DRAFT" }], {
      creatorHandle: "porkyoot",
      fallbackCatalog: FALLBACK_CATALOG,
    });
    expect(merged).toEqual(FALLBACK_CATALOG);
  });
});

describe("Jinxxy build-time loader", () => {
  it("returns fallback catalog when no API key config is provided", async () => {
    const result = await loadJinxxyCatalog(FALLBACK_CATALOG, undefined);
    expect(result).toEqual(FALLBACK_CATALOG);
  });

  it("fetches list and detail endpoints with x-api-key header and returns merged catalog", async () => {
    const fetchMock = vi.fn(async (input: string | URL) => {
      const url = String(input);
      if (url.endsWith("/products?limit=50")) {
        return new Response(JSON.stringify({ results: [{ id: "101" }] }), { status: 200 });
      }
      if (url.endsWith("/products/101")) {
        return new Response(
          JSON.stringify({
            id: "101",
            name: "Woter Shaders",
            url: "6oDWt",
            base_price: 0,
            pwyw_pricing: true,
            currency_code: "USD",
            visibility: "PUBLISHED",
          }),
          { status: 200 },
        );
      }
      return new Response("Not Found", { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await loadJinxxyCatalog(FALLBACK_CATALOG, {
      apiKey: "test-key",
      creatorHandle: "porkyoot",
    });

    expect(result).toHaveLength(1);
    expect(result[0]?.gumroadUrl).toBe("https://jinxxy.com/porkyoot/6oDWt");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("returns fallback catalog when the Jinxxy API responds with an error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("Unauthorized", { status: 401 })),
    );
    const result = await loadJinxxyCatalog(FALLBACK_CATALOG, {
      apiKey: "bad-key",
      creatorHandle: "porkyoot",
    });
    expect(result).toEqual(FALLBACK_CATALOG);
  });
});
