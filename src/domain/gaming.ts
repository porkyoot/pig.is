import type { ModelId } from "../config/models";
import type { BrandIconKey } from "../lib/brandIcons";
import type { LocalizedString } from "../stores/uiStore";

export type GamingTone = "primary" | "secondary" | "tertiary" | "accent";

export type GamingShowcaseChip = {
  readonly id: string;
  readonly iconName: string;
  readonly copyValue?: string | undefined;
  readonly label: LocalizedString;
};

export type GamingShowcaseEntry = {
  readonly id: string;
  readonly anchorId: string;
  readonly presetId: ModelId;
  readonly tone: GamingTone;
  readonly iconName: string;
  readonly title: LocalizedString;
  readonly subtitle: LocalizedString;
  readonly modelPath: string;
  readonly fallbackModelPath?: string | undefined;
  readonly dreamAddress?: string | undefined;
  readonly comingSoon?: boolean | undefined;
  readonly placeholderNote: LocalizedString;
  readonly chips: readonly GamingShowcaseChip[];
};

export type GamingVillagerItem = {
  readonly id: string;
  readonly name: string;
  readonly iconPath: string;
};

export type GamingNintendoData = {
  readonly handle: string;
  readonly friendCode: string;
  readonly islandName: string;
  readonly dreamAddress: string;
  readonly creatorId?: string | undefined;
  readonly nativeFruit: LocalizedString;
  readonly statusNote: LocalizedString;
  readonly villagers?: readonly GamingVillagerItem[] | undefined;
};

export type GamingProfileItem = {
  readonly id: string;
  readonly platform: string;
  readonly brandKey?: BrandIconKey | undefined;
  readonly iconName: string;
  readonly handle: string;
  readonly copyValue: string;
  readonly url?: string | undefined;
  readonly note: LocalizedString;
};

export type GamingPlaystyleTag = {
  readonly id: string;
  readonly iconName: string;
  readonly tone: GamingTone;
  readonly label: LocalizedString;
};

export type GamingMinecraftMapConfig = {
  readonly embedUrl: string;
  readonly coordsLabel: string;
  readonly serverLabel: string;
  readonly note: LocalizedString;
};

export type GamingArchiveItem = {
  readonly id: string;
  readonly name: string;
  readonly platform: string;
  readonly iconName: string;
  readonly tone: GamingTone;
  readonly genre: LocalizedString;
  readonly vibe: LocalizedString;
};

export function resolveAvailableModelUrl(
  primaryPath: string,
  fallbackPath: string | undefined,
  existingPublicPaths: ReadonlySet<string>,
): string | null {
  if (existingPublicPaths.has(primaryPath)) {
    return primaryPath;
  }
  if (fallbackPath !== undefined && existingPublicPaths.has(fallbackPath)) {
    return fallbackPath;
  }
  return null;
}
