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

export const STOREFRONT_PORTALS: readonly StorefrontPortalItem[] = [
  {
    id: "portal-gumroad",
    brandKey: "gumroad",
    handle: "@porky00t",
    url: "https://porky00t.gumroad.com",
    title: { fr: "Gumroad Store", en: "Gumroad Store" },
    note: {
      fr: "Galaxy Gadget Emotes, shaders & packs VFX",
      en: "Galaxy Gadget Emotes, shaders & VFX packs",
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
  {
    id: "portal-soundcloud",
    brandKey: "soundcloud",
    handle: "porkyoot/likes",
    url: "https://soundcloud.com/porkyoot/likes",
    title: { fr: "SoundCloud · J'aime", en: "SoundCloud · Likes" },
    note: {
      fr: "Coups de cœur audio : chiptune kawaii, happy hardcore, psytrance & breakcore",
      en: "Liked tracks: sparkling chiptune, happy hardcore, psytrance & breakcore",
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

export function extractArtworkVersions(items: readonly ArtworkItem[]): readonly ArtworkVersion[] {
  const seen = new Set<ArtworkVersion>();
  for (const item of items) {
    if (item.version !== undefined) {
      seen.add(item.version);
    }
  }
  return Array.from(seen).sort();
}
