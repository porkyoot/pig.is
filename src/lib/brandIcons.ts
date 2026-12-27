import {
  siBluesky,
  siDeviantart,
  siDiscord,
  siFuraffinity,
  siGithub,
  siGumroad,
  siSoundcloud,
  siSteam,
  siTelegram,
  siTiktok,
  siTwitch,
  siVrchat,
  siX,
  siYoutube,
} from "simple-icons";

type BrandIconEntry = {
  readonly title: string;
  readonly path: string;
  readonly hex: string;
};

const NINTENDO_SWITCH_FALLBACK: BrandIconEntry = {
  title: "Nintendo Switch",
  hex: "E60012",
  path: "M14.176 24h3.674c3.376 0 6.15-2.774 6.15-6.15V6.15C24 2.775 21.226 0 17.85 0H14.176c-.117 0-.213.095-.213.213v23.574c0 .118.096.213.213.213zm4.597-11.275a2.126 2.126 0 1 1 0 4.252 2.126 2.126 0 0 1 0-4.252zm-7.17-12.512V23.787c0 .118-.095.213-.213.213H6.15C2.775 24 0 21.226 0 17.85V6.15C0 2.775 2.775 0 6.15 0h5.24c.118 0 .213.095.213.213zm-1.91 1.72H6.15a4.22 4.22 0 0 0-4.218 4.217v11.7a4.22 4.22 0 0 0 4.218 4.217h3.543V1.933zM5.818 5.21a2.025 2.025 0 1 1 0 4.05 2.025 2.025 0 0 1 0-4.05z",
};

const MINECRAFT_FALLBACK: BrandIconEntry = {
  title: "Minecraft",
  hex: "5B9E47",
  path: "M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm2 4v4h4V6H6zm8 0v4h4V6h-4zm-4 4v2H8v6h2v-2h4v2h2v-6h-2v-2h-4z",
};

function toEntry(icon: {
  readonly title: string;
  readonly path: string;
  readonly hex: string;
}): BrandIconEntry {
  return {
    title: icon.title,
    path: icon.path,
    hex: icon.hex,
  };
}

const BRAND_ICONS = {
  twitch: toEntry(siTwitch),
  youtube: toEntry(siYoutube),
  tiktok: toEntry(siTiktok),
  bluesky: toEntry(siBluesky),
  x: toEntry(siX),
  telegram: toEntry(siTelegram),
  discord: toEntry(siDiscord),
  github: toEntry(siGithub),
  gumroad: toEntry(siGumroad),
  deviantart: toEntry(siDeviantart),
  furaffinity: toEntry(siFuraffinity),
  vrchat: toEntry(siVrchat),
  steam: toEntry(siSteam),
  soundcloud: toEntry(siSoundcloud),
  minecraft: MINECRAFT_FALLBACK,
  nintendoSwitch: NINTENDO_SWITCH_FALLBACK,
} as const satisfies Record<string, BrandIconEntry>;

export type BrandIconKey = keyof typeof BRAND_ICONS;

export function getBrandIcon(key: BrandIconKey): BrandIconEntry {
  return BRAND_ICONS[key];
}

export function resolveBrandCssId(key: BrandIconKey): string {
  return key === "nintendoSwitch" ? "nintendo-switch" : key;
}
