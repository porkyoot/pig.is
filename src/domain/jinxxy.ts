import type { GumroadAssetItem } from "./creative";

type JinxxyProductSummary = {
  readonly id?: unknown;
  readonly name?: unknown;
};

export type JinxxyProductDetail = {
  readonly id?: unknown;
  readonly name?: unknown;
  readonly base_price?: unknown;
  readonly pwyw_pricing?: unknown;
  readonly currency_code?: unknown;
  readonly category?: unknown;
  readonly type?: unknown;
  readonly tags?: unknown;
  readonly visibility?: unknown;
  readonly url?: unknown;
};

type JinxxyMergeOptions = {
  readonly creatorHandle: string;
  readonly fallbackCatalog: readonly GumroadAssetItem[];
};

const DEFAULT_HANDLE = "porkyoot";
const DEFAULT_COVER_IMAGE = "/images/creative/jinxxy-dark-relativity.webp";
const JINXXY_BASE_URL = "https://jinxxy.com";

function readString(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeHandle(raw: string | undefined): string {
  const cleaned = readString(raw)?.replace(/^@/, "");
  return cleaned ?? DEFAULT_HANDLE;
}

export function buildJinxxyProductUrl(handle: string, urlSlug: string): string {
  const safeHandle = encodeURIComponent(normalizeHandle(handle));
  const safeSlug = encodeURIComponent(urlSlug.replace(/^\/+/, ""));
  return `${JINXXY_BASE_URL}/${safeHandle}/${safeSlug}`;
}

export function formatJinxxyPrice(detail: JinxxyProductDetail): {
  readonly isFree: boolean;
  readonly priceLabel: string;
} {
  const basePrice = typeof detail.base_price === "number" ? detail.base_price : 0;
  const pwyw = detail.pwyw_pricing === true;
  if (basePrice <= 0) {
    return { isFree: true, priceLabel: pwyw ? "Free / $0+" : "Free" };
  }
  const amount = (basePrice / 100).toFixed(2);
  const prefix = detail.currency_code === "EUR" ? "€" : "$";
  return { isFree: false, priceLabel: pwyw ? `${prefix}${amount}+` : `${prefix}${amount}` };
}

function inferCategory(detail: JinxxyProductDetail): GumroadAssetItem["category"] {
  const category = readString(detail.category)?.toLowerCase() ?? "";
  if (category.includes("shader")) {
    return "shader";
  }
  if (category.includes("prop") || category.includes("avatar")) {
    return "animation-vfx";
  }
  return "props-3d";
}

function formatTag(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.toLowerCase() === "whormhole") {
    return "Wormhole";
  }
  if (trimmed.toLowerCase() === "vrchat") {
    return "VRChat";
  }
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function normalizeTags(raw: unknown): readonly string[] {
  if (!Array.isArray(raw)) {
    return ["VRChat"];
  }
  const tags = raw
    .map((entry) => readString(entry))
    .filter((entry): entry is string => entry !== undefined)
    .map(formatTag);
  return tags.length > 0 ? tags : ["VRChat"];
}

function findFallbackMatch(
  fallbackCatalog: readonly GumroadAssetItem[],
  productUrl: string,
  name: string,
): GumroadAssetItem | undefined {
  const lowerUrl = productUrl.toLowerCase();
  const lowerName = name.toLowerCase();
  return fallbackCatalog.find((entry) => {
    if (entry.gumroadUrl.toLowerCase() === lowerUrl) {
      return true;
    }
    return entry.title.en.toLowerCase() === lowerName;
  });
}

function mapSingleJinxxyProduct(
  detail: JinxxyProductDetail,
  handle: string,
  fallbackCatalog: readonly GumroadAssetItem[],
): GumroadAssetItem | undefined {
  if (detail.visibility !== undefined && detail.visibility !== "PUBLISHED") {
    return undefined;
  }
  const urlSlug = readString(detail.url);
  const name = readString(detail.name);
  if (urlSlug === undefined || name === undefined) {
    return undefined;
  }
  const productUrl = buildJinxxyProductUrl(handle, urlSlug);
  const fallback = findFallbackMatch(fallbackCatalog, productUrl, name);
  const price = formatJinxxyPrice(detail);

  if (fallback !== undefined) {
    return {
      ...fallback,
      gumroadUrl: productUrl,
      isFree: price.isFree,
      priceLabel: price.priceLabel,
    };
  }

  return {
    id: `jinxxy-${urlSlug.toLowerCase()}`,
    category: inferCategory(detail),
    isFree: price.isFree,
    priceLabel: price.priceLabel,
    previewImage: DEFAULT_COVER_IMAGE,
    gumroadUrl: productUrl,
    title: { fr: name, en: name },
    summary: {
      fr: "Création disponible sur la boutique Jinxxy de @porkyoot.",
      en: "Available on @porkyoot's Jinxxy storefront.",
    },
    techTags: normalizeTags(detail.tags),
  };
}

export function mergeJinxxyCatalog(
  details: readonly JinxxyProductDetail[],
  options: JinxxyMergeOptions,
): readonly GumroadAssetItem[] {
  const handle = normalizeHandle(options.creatorHandle);
  const mapped: GumroadAssetItem[] = [];
  for (const detail of details) {
    const item = mapSingleJinxxyProduct(detail, handle, options.fallbackCatalog);
    if (item !== undefined) {
      mapped.push(item);
    }
  }
  return mapped.length > 0 ? mapped : options.fallbackCatalog;
}

function readSummaryId(entry: unknown): string | undefined {
  if (typeof entry !== "object" || entry === null || !("id" in entry)) {
    return undefined;
  }
  return readString((entry as JinxxyProductSummary).id);
}

export function extractJinxxyProductIds(payload: unknown): readonly string[] {
  if (typeof payload !== "object" || payload === null || !("results" in payload)) {
    return [];
  }
  const results = (payload as { readonly results?: unknown }).results;
  if (!Array.isArray(results)) {
    return [];
  }
  return results.map(readSummaryId).filter((id): id is string => id !== undefined);
}
