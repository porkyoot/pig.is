import type { BrandIconKey } from "../lib/brandIcons";
import type { LocalizedString } from "../stores/uiStore";

type GumroadCategory = "shader" | "animation-vfx" | "props-3d";
export type GumroadFilter = "all" | GumroadCategory | "free";

export type GumroadAssetItem = {
  readonly id: string;
  readonly category: GumroadCategory;
  readonly isFree: boolean;
  readonly priceLabel: string;
  readonly previewImage: string;
  readonly previewVideoUrl?: string | undefined;
  readonly gumroadUrl: string;
  readonly title: LocalizedString;
  readonly summary: LocalizedString;
  readonly techTags: readonly string[];
};

type ArtworkCategory = "character-art" | "vrchat-screenshots" | "friends-fanart" | "logos-badges";
export type ArtworkFilter = "all" | ArtworkCategory;
export type ArtworkVersion = "v1" | "v2" | "v3" | "v4";
export type ArtworkVersionFilter = "all" | ArtworkVersion;

export type ArtworkItem = {
  readonly id: string;
  readonly category: ArtworkCategory;
  readonly version?: ArtworkVersion | undefined;
  readonly platform: "furaffinity" | "deviantart" | "gallery" | "vrchat";
  readonly imageSrc: string;
  readonly originalUrl?: string | undefined;
  readonly artist: string;
  readonly title: LocalizedString;
  readonly caption: LocalizedString;
};

export type StorefrontPortalItem = {
  readonly id: string;
  readonly brandKey?: BrandIconKey;
  readonly iconName?: string;
  readonly handle: string;
  readonly url: string;
  readonly title: LocalizedString;
  readonly note: LocalizedString;
};

const GUMROAD_SPECIFIC_FILTERS: readonly Exclude<GumroadFilter, "all">[] = [
  "shader",
  "animation-vfx",
  "props-3d",
  "free",
];

const ARTWORK_DISPLAY_ORDER: Readonly<Record<string, number>> = {
  "gallery-v3-porkyoot": 0,
  "gallery-v2-porkyoot": 1,
  "gallery-v1-etoile-fruit": 2,
  "gallery-v1-ref-chubby": 3,
  "gallery-v2-chibi-apose": 4,
  "gallery-v1-vrc-beach": 5,
  "gallery-v1-vrc-snout": 6,
  "gallery-v2-emote-fire": 7,
  "gallery-v2-emote-nerd": 8,
  "gallery-v2-emote-grin": 9,
  "gallery-v2-emote-stare": 10,
  "art-etoile-cutepose": 11,
  "art-pig-badge-88x31": 12,
};

export const STOREFRONT_PORTALS: readonly StorefrontPortalItem[] = [
  {
    id: "portal-jinxxy",
    iconName: "storefront",
    handle: "@porkyoot",
    url: "https://jinxxy.com/porkyoot",
    title: { fr: "Jinxxy Store", en: "Jinxxy Store" },
    note: {
      fr: "Shaders VRChat & packs d'emotes Galaxy Gadget",
      en: "VRChat shaders & Galaxy Gadget emote packs",
    },
  },
  {
    id: "portal-furaffinity",
    brandKey: "furaffinity",
    handle: "@porkyoot",
    url: "https://www.furaffinity.net/user/porkyoot",
    title: { fr: "FurAffinity Gallery", en: "FurAffinity Gallery" },
    note: { fr: "Galerie 2D, Snorklin & commissions", en: "2D gallery, Snorklin & commissions" },
  },
  {
    id: "portal-deviantart",
    brandKey: "deviantart",
    handle: "@porkyoot",
    url: "https://www.deviantart.com/porkyoot",
    title: { fr: "deviantArt Portfolio", en: "deviantArt Portfolio" },
    note: { fr: "Illustrations, stickers & badges", en: "Illustrations, stickers & badges" },
  },
  {
    id: "portal-github",
    brandKey: "github",
    handle: "@porkyoot",
    url: "https://github.com/porkyoot",
    title: { fr: "GitHub Shaders / Code", en: "GitHub Shaders / Code" },
    note: {
      fr: "Sources HLSL, outils Unity & projets open-source",
      en: "HLSL sources, Unity tools & open-source projects",
    },
  },
];

export function filterGumroadAssets(
  items: readonly GumroadAssetItem[],
  filter: GumroadFilter,
): readonly GumroadAssetItem[] {
  if (filter === "all") {
    return items;
  }
  if (filter === "free") {
    return items.filter((item) => item.isFree);
  }
  return items.filter((item) => item.category === filter);
}

export function getAvailableGumroadFilters(items: readonly GumroadAssetItem[]): readonly GumroadFilter[] {
  const nonEmpty = GUMROAD_SPECIFIC_FILTERS.filter((id) => filterGumroadAssets(items, id).length > 0);
  if (nonEmpty.length <= 1) {
    return [];
  }
  return ["all", ...nonEmpty];
}

export function filterArtworks(
  items: readonly ArtworkItem[],
  filter: ArtworkFilter,
  versionFilter: ArtworkVersionFilter = "all",
): readonly ArtworkItem[] {
  return items.filter((item) => {
    const matchesCategory = filter === "all" || item.category === filter;
    const matchesVersion = versionFilter === "all" || item.version === versionFilter;
    return matchesCategory && matchesVersion;
  });
}

export function sortArtworks(items: readonly ArtworkItem[]): readonly ArtworkItem[] {
  return [...items].sort((a, b) => (ARTWORK_DISPLAY_ORDER[a.id] ?? 99) - (ARTWORK_DISPLAY_ORDER[b.id] ?? 99));
}

export function extractArtworkVersions(items: readonly ArtworkItem[]): readonly ArtworkVersion[] {
  const seen = new Set<ArtworkVersion>();
  for (const item of items) {
    if (item.version !== undefined) {
      seen.add(item.version);
    }
  }
  return Array.from(seen).sort();
}
