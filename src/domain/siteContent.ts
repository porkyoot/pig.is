import type { Locale } from "../i18n/translator";

export type LocalizedText = Readonly<Record<Locale, string>>;
export type LocalizedList = Readonly<Record<Locale, readonly string[]>>;

type IdentityBadge = {
  readonly id: string;
  readonly emoji: string;
  readonly label: LocalizedText;
};

type SiteIdentity = {
  readonly name: string;
  readonly handle: string;
  readonly domain: string;
  readonly timeZone: string;
  readonly streamSchedule: LocalizedText;
  readonly badges: readonly IdentityBadge[];
};

type SiteBios = {
  readonly short: LocalizedText;
  readonly medium: LocalizedText;
};

export type PlatformLinkSeed = {
  readonly id: string;
  readonly name: LocalizedText;
  readonly slug: `/${string}`;
  readonly targetUrl: string;
  readonly iconId: string;
};

export type PlatformLink = PlatformLinkSeed & {
  readonly shortUrl: string;
};

type SiteLinkGroups = {
  readonly onAir: {
    readonly title: LocalizedText;
    readonly formatTags: readonly string[];
    readonly links: readonly PlatformLink[];
  };
  readonly community: {
    readonly title: LocalizedText;
    readonly links: readonly PlatformLink[];
    readonly secondaryAction: PlatformLink;
  };
  readonly socials: {
    readonly title: LocalizedText;
    readonly links: readonly PlatformLink[];
  };
};

export type UniverseTabId = "whatIDo" | "scienceOmnivore" | "playlist" | "likes" | "dislikes";

export type UniverseTab = {
  readonly id: UniverseTabId;
  readonly title: LocalizedText;
  readonly items: LocalizedList;
};

export type CharacterSwatchId =
  "bodyPink" | "snoutRaspberry" | "hairSky" | "hairCobalt" | "bandanaGreen" | "starGold" | "bellyGlow";

export type CharacterPaletteSwatch = {
  readonly id: CharacterSwatchId;
  readonly hex: string;
  readonly swatchVar: string;
  readonly label: LocalizedText;
};

type CharacterPose = {
  readonly id: string;
  readonly name: LocalizedText;
  readonly iconName: string;
  readonly description: LocalizedText;
};

type CharacterConstellationZone = {
  readonly id: string;
  readonly name: LocalizedText;
  readonly detail: LocalizedText;
};

export type ArtistCreditSlot = {
  readonly id: "art2d" | "model3d" | "shaders";
  readonly role: LocalizedText;
  readonly artistName: string | null;
  readonly artistUrl: string | null;
  readonly placeholder: LocalizedText;
};

export type CharacterRefContent = {
  readonly title: LocalizedText;
  readonly species: LocalizedText;
  readonly palette: readonly CharacterPaletteSwatch[];
  readonly poses: readonly CharacterPose[];
  readonly signatureExpression: {
    readonly name: string;
    readonly description: LocalizedText;
  };
  readonly constellations: readonly CharacterConstellationZone[];
  readonly fanartTag: string;
  readonly fanartRules: LocalizedList;
  readonly artistCredits: readonly ArtistCreditSlot[];
};

type SetupSpecTone =
  | "primary"
  | "secondary"
  | "tertiary"
  | "accent"
  | "surface"
  | "pink"
  | "cyan"
  | "mint"
  | "gold"
  | "lavender"
  | "coral";
export type SetupSpecLayer = "hardware" | "software" | "runtime";

export type SetupSpecField = {
  readonly id: string;
  readonly left: LocalizedText;
  readonly right: LocalizedText;
  readonly icon: string;
  readonly color: SetupSpecTone;
  readonly layer?: SetupSpecLayer | undefined;
  readonly editable?: boolean | undefined;
};

export type SetupSubTabId = "pc" | "vrStack" | "audioWorkflow";

export type SetupSubTab = {
  readonly id: SetupSubTabId;
  readonly title: LocalizedText;
  readonly summary: LocalizedText;
  readonly specs: readonly SetupSpecField[];
  readonly hasGallerySlot: boolean;
  readonly galleryPlaceholder?: LocalizedText;
};

export type SiteContent = {
  readonly identity: SiteIdentity;
  readonly bios: SiteBios;
  readonly askMeAbout: {
    readonly title: LocalizedText;
    readonly topics: LocalizedList;
  };
  readonly links: SiteLinkGroups;
  readonly universeTabs: readonly UniverseTab[];
  readonly characterRef: CharacterRefContent;
  readonly setupTabs: readonly SetupSubTab[];
};

export function pickLocalized(text: LocalizedText, locale: Locale): string {
  return text[locale];
}

export function pickLocalizedList(list: LocalizedList, locale: Locale): readonly string[] {
  return list[locale];
}

export function formatShortUrl(domain: string, slug: `/${string}`): string {
  return `${domain}${slug}`;
}

export function buildIndieBadgeSnippet(domain: string, name: string): string {
  return `<a href="https://${domain}" rel="noopener noreferrer">${name} (${domain})</a>`;
}
