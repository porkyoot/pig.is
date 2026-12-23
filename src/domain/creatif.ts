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

type ArtworkCategory = "character-art" | "friends-fanart" | "logos-badges";
export type ArtworkFilter = "all" | ArtworkCategory;

export type ArtworkItem = {
  readonly id: string;
  readonly category: ArtworkCategory;
  readonly platform: "furaffinity" | "deviantart";
  readonly imageSrc: string;
  readonly originalUrl: string;
  readonly artist: string;
  readonly title: LocalizedString;
  readonly caption: LocalizedString;
};

export type StorefrontPortalItem = {
  readonly id: string;
  readonly brandKey: BrandIconKey;
  readonly handle: string;
  readonly url: string;
  readonly title: LocalizedString;
  readonly note: LocalizedString;
};

export const STOREFRONT_PORTALS: readonly StorefrontPortalItem[] = [
  {
    id: "portal-gumroad",
    brandKey: "gumroad",
    handle: "@porkyoot",
    url: "https://porkyoot.gumroad.com",
    title: { fr: "Gumroad Store", en: "Gumroad Store" },
    note: { fr: "Shaders HLSL, VFX & accessoires 3D ($0+)", en: "HLSL shaders, VFX & 3D accessories ($0+)" },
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
    note: { fr: "Sources HLSL, outils Unity & vibecode", en: "HLSL sources, Unity tools & vibecode" },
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

export function filterArtworks(items: readonly ArtworkItem[], filter: ArtworkFilter): readonly ArtworkItem[] {
  if (filter === "all") {
    return items;
  }
  return items.filter((item) => item.category === filter);
}
