import type { Locale } from "../i18n/translator";
import {
  pickLocalized,
  pickLocalizedList,
  type SiteContent,
} from "../domain/siteContent";
import { SITE_CHARACTER_REF } from "./siteCharacterContent";
import {
  SITE_ASK_ME_ABOUT,
  SITE_BIOS,
  SITE_IDENTITY,
  SITE_LINKS,
} from "./siteIdentityContent";
import { SITE_SETUP_TABS } from "./siteSetupContent";
import { SITE_UNIVERSE_TABS } from "./siteUniverseContent";

export const SITE_CONTENT: SiteContent = {
  identity: SITE_IDENTITY,
  bios: SITE_BIOS,
  askMeAbout: SITE_ASK_ME_ABOUT,
  links: SITE_LINKS,
  universeTabs: SITE_UNIVERSE_TABS,
  characterRef: SITE_CHARACTER_REF,
  setupTabs: SITE_SETUP_TABS,
};

export function getAllShortLinks() {
  return [
    ...SITE_CONTENT.links.onAir.links,
    ...SITE_CONTENT.links.community.links,
    SITE_CONTENT.links.community.secondaryAction,
    ...SITE_CONTENT.links.socials.links,
  ] as const;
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
