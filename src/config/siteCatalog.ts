import characterRaw from "../../content/data/character.json";
import identityRaw from "../../content/data/identity.json";
import setupCoreRaw from "../../content/data/setupCore.json";
import setupMountsRaw from "../../content/data/setupMounts.json";
import setupPeripheralsRaw from "../../content/data/setupPeripherals.json";
import setupVrRaw from "../../content/data/setupVr.json";
import universeRaw from "../../content/data/universe.json";
import { type BilingualSetupItem, localizeSetupItems, type SetupItem } from "../domain/setup";
import {
  type ArtistCreditSlot,
  type CharacterPaletteSwatch,
  type CharacterRefContent,
  formatShortUrl,
  type PlatformLink,
  type PlatformLinkSeed,
  pickLocalized,
  pickLocalizedList,
  type SetupSubTab,
  type SiteContent,
  type UniverseTab,
} from "../domain/siteContent";
import type { Locale } from "../i18n/translator";
import { CHARACTER_PALETTE_TOKENS } from "../tokens/characterPalette";
import { resolveSetupItemImages, SETUP_MAP_DAY_SRC, SETUP_MAP_NIGHT_SRC } from "../tokens/setupMedia";

export { SETUP_MAP_DAY_SRC, SETUP_MAP_NIGHT_SRC };

function hydrateLink(domain: string, seed: PlatformLinkSeed): PlatformLink {
  return {
    ...seed,
    shortUrl: formatShortUrl(domain, seed.slug),
  };
}

function hydrateLinkList(domain: string, seeds: readonly PlatformLinkSeed[]): readonly PlatformLink[] {
  return seeds.map((item) => hydrateLink(domain, item));
}

const CHARACTER_PALETTE: readonly CharacterPaletteSwatch[] = CHARACTER_PALETTE_TOKENS.map((token) => ({
  ...token,
  label: characterRaw.swatchLabels[token.id],
}));

const CHARACTER_REF: CharacterRefContent = {
  title: characterRaw.title,
  species: characterRaw.species,
  palette: CHARACTER_PALETTE,
  poses: characterRaw.poses,
  signatureExpression: characterRaw.signatureExpression,
  constellations: characterRaw.constellations,
  fanartTag: characterRaw.fanartTag,
  fanartRules: characterRaw.fanartRules,
  artistCredits: characterRaw.artistCredits as readonly ArtistCreditSlot[],
};

const DOMAIN = identityRaw.identity.domain;
const rawLinks = identityRaw.links;
const rawOnAir = rawLinks.onAir;
const rawCommunity = rawLinks.community;
const rawSocials = rawLinks.socials;

export const SITE_CONTENT: SiteContent = {
  identity: identityRaw.identity,
  bios: identityRaw.bios,
  askMeAbout: identityRaw.askMeAbout,
  links: {
    onAir: {
      title: rawOnAir.title,
      formatTags: rawOnAir.formatTags,
      links: hydrateLinkList(DOMAIN, rawOnAir.links as readonly PlatformLinkSeed[]),
    },
    community: {
      title: rawCommunity.title,
      links: hydrateLinkList(DOMAIN, rawCommunity.links as readonly PlatformLinkSeed[]),
      secondaryAction: hydrateLink(DOMAIN, rawCommunity.secondaryAction as PlatformLinkSeed),
    },
    socials: {
      title: rawSocials.title,
      links: hydrateLinkList(DOMAIN, rawSocials.links as readonly PlatformLinkSeed[]),
    },
  },
  universeTabs: universeRaw.universeTabs as readonly UniverseTab[],
  characterRef: CHARACTER_REF,
  setupTabs: universeRaw.setupTabs as readonly SetupSubTab[],
};

type RawSetupSeed = Omit<BilingualSetupItem, "images">;

function attachImages(seeds: readonly RawSetupSeed[]): readonly BilingualSetupItem[] {
  return seeds.map((seed) => ({
    ...seed,
    images: resolveSetupItemImages(seed.id),
  }));
}

export const BILINGUAL_SETUP_CATALOG: readonly BilingualSetupItem[] = attachImages([
  ...(setupCoreRaw as readonly RawSetupSeed[]),
  ...(setupMountsRaw as readonly RawSetupSeed[]),
  ...(setupPeripheralsRaw as readonly RawSetupSeed[]),
  ...(setupVrRaw as readonly RawSetupSeed[]),
]);

export function getLocalizedSetupCatalog(locale: Locale): readonly SetupItem[] {
  return localizeSetupItems(BILINGUAL_SETUP_CATALOG, locale);
}

export function getAllShortLinks(): readonly PlatformLink[] {
  const { onAir, community, socials } = SITE_CONTENT.links;
  return [...onAir.links, ...community.links, community.secondaryAction, ...socials.links];
}

export function getLocalizedSiteMeta(locale: Locale) {
  return {
    name: SITE_CONTENT.identity.name,
    handle: SITE_CONTENT.identity.handle,
    domain: SITE_CONTENT.identity.domain,
    timeZone: SITE_CONTENT.identity.timeZone,
    streamSchedule: pickLocalized(SITE_CONTENT.identity.streamSchedule, locale),
    shortBio: pickLocalized(SITE_CONTENT.bios.short, locale),
    mediumBio: pickLocalized(SITE_CONTENT.bios.medium, locale),
    askMeAboutTitle: pickLocalized(SITE_CONTENT.askMeAbout.title, locale),
    askMeAboutTopics: pickLocalizedList(SITE_CONTENT.askMeAbout.topics, locale),
  };
}
