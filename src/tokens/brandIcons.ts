export type BrandGlyphId =
  | "hp"
  | "samsung"
  | "twitch"
  | "youtube"
  | "tiktok"
  | "discord"
  | "telegram"
  | "bluesky"
  | "x"
  | "furaffinity"
  | "vrchat"
  | "fifine"
  | "logitech"
  | "joyreken"
  | "edifier"
  | "nothing"
  | "suptek"
  | "worldlift"
  | "ixtech"
  | "exco"
  | "divoom"
  | "wobkey"
  | "parisot"
  | "github"
  | "gumroad"
  | "deviantart"
  | "steam"
  | "soundcloud"
  | "minecraft"
  | "nintendo-switch";

const LIBRARY_BRAND_IDS: ReadonlySet<BrandGlyphId> = new Set([
  "hp",
  "samsung",
  "twitch",
  "youtube",
  "tiktok",
  "discord",
  "telegram",
  "bluesky",
  "x",
  "furaffinity",
  "vrchat",
  "github",
  "gumroad",
  "deviantart",
  "steam",
  "soundcloud",
  "minecraft",
  "nintendo-switch",
]);

const BRAND_ASSET_BY_ID: Readonly<Record<BrandGlyphId, string>> = {
  hp: "/icons/brands/hp.svg",
  samsung: "/icons/brands/samsung.svg",
  twitch: "/icons/brands/twitch.svg",
  youtube: "/icons/brands/youtube.svg",
  tiktok: "/icons/brands/tiktok.svg",
  discord: "/icons/brands/discord.svg",
  telegram: "/icons/brands/telegram.svg",
  bluesky: "/icons/brands/bluesky.svg",
  x: "/icons/brands/x.svg",
  furaffinity: "/icons/brands/furaffinity.svg",
  vrchat: "/icons/brands/vrchat.svg",
  fifine: "/icons/brands/fifine.svg",
  logitech: "/icons/brands/logitech.svg",
  joyreken: "/icons/brands/joyreken.svg",
  edifier: "/icons/brands/edifier.svg",
  nothing: "/icons/brands/nothing.svg",
  suptek: "/icons/brands/suptek.svg",
  worldlift: "/icons/brands/worldlift.svg",
  ixtech: "/icons/brands/ixtech.svg",
  exco: "/icons/brands/exco.svg",
  divoom: "/icons/brands/divoom.svg",
  wobkey: "/icons/brands/wobkey.svg",
  parisot: "/icons/brands/parisot.svg",
  github: "/icons/brands/github.svg",
  gumroad: "/icons/brands/gumroad.svg",
  deviantart: "/icons/brands/deviantart.svg",
  steam: "/icons/brands/steam.svg",
  soundcloud: "/icons/brands/soundcloud.svg",
  minecraft: "/icons/brands/minecraft.svg",
  "nintendo-switch": "/icons/brands/nintendo-switch.svg",
};

export function isBrandGlyphId(value: string): value is BrandGlyphId {
  return Object.hasOwn(BRAND_ASSET_BY_ID, value);
}

export function resolveBrandIconAsset(name: string): string | undefined {
  return isBrandGlyphId(name) ? BRAND_ASSET_BY_ID[name] : undefined;
}

export function isLibraryBrandIcon(name: string): boolean {
  return isBrandGlyphId(name) && LIBRARY_BRAND_IDS.has(name);
}
