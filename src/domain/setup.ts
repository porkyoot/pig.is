import type { Locale } from "../i18n/translator";
import type { LocalizedList, LocalizedText } from "./siteContent";

export type SetupCategory = "audio" | "peripherals" | "compute" | "displays" | "mounts_desk" | "decor" | "vr";
export type SetupCategoryFilter = "all" | SetupCategory;
export type SetupColor = "white" | "pink" | "black";
export type SetupColorFilter = "all" | SetupColor;

type SetupHotspotSlot =
  | "etoileSign"
  | "flatMonitor"
  | "curvedMonitor"
  | "mixer"
  | "mic"
  | "mouse"
  | "hub"
  | "speakers"
  | "headphones"
  | "monitorArm"
  | "laptopTray"
  | "micArm"
  | "keycaps"
  | "wristRest"
  | "timegate"
  | "streamDeck"
  | "keyboard"
  | "desk"
  | "laptop"
  | "vrHeadset"
  | "baseStationLeft"
  | "vrControllers"
  | "babbleTracker";

type SetupBrandId =
  | "fifine"
  | "logitech"
  | "joyreken"
  | "edifier"
  | "nothing"
  | "suptek"
  | "worldlift"
  | "ixtech"
  | "generic"
  | "exco"
  | "divoom"
  | "wobkey"
  | "parisot"
  | "hp"
  | "samsung"
  | "steam"
  | "custom";

export type BilingualSetupItem = {
  readonly id: string;
  readonly name: LocalizedText;
  readonly brand: string;
  readonly brandId: SetupBrandId;
  readonly category: SetupCategory;
  readonly color: SetupColor;
  readonly iconName: string;
  readonly hotspotSlot: SetupHotspotSlot;
  readonly features: LocalizedList;
  readonly productUrl: string;
  readonly images: readonly string[];
};

export type SetupItem = {
  readonly id: string;
  readonly name: string;
  readonly brand: string;
  readonly brandId: SetupBrandId;
  readonly category: SetupCategory;
  readonly color: SetupColor;
  readonly iconName: string;
  readonly hotspotSlot: SetupHotspotSlot;
  readonly features: readonly string[];
  readonly productUrl: string;
  readonly images: readonly string[];
};

export type SetupFilterState = {
  readonly category: SetupCategoryFilter;
  readonly color: SetupColorFilter;
  readonly query: string;
};

export const SETUP_CATEGORIES: readonly SetupCategoryFilter[] = [
  "all",
  "vr",
  "audio",
  "peripherals",
  "compute",
  "displays",
  "mounts_desk",
  "decor",
];

export const SETUP_COLORS: readonly SetupColorFilter[] = ["all", "white", "pink", "black"];

export const DEFAULT_SETUP_FILTER: SetupFilterState = {
  category: "all",
  color: "all",
  query: "",
};

export function localizeSetupItems(
  items: readonly BilingualSetupItem[],
  locale: Locale,
): readonly SetupItem[] {
  return items.map((item) => ({
    ...item,
    name: item.name[locale],
    features: item.features[locale],
  }));
}

function matchesQuery(item: SetupItem, normalizedQuery: string): boolean {
  const haystack = `${item.name} ${item.brand} ${item.features.join(" ")}`.toLowerCase();
  return haystack.includes(normalizedQuery);
}

export function filterSetupItems(
  items: readonly SetupItem[],
  filter: SetupFilterState,
): readonly SetupItem[] {
  const normalizedQuery = filter.query.trim().toLowerCase();
  return items.filter((item) => {
    if (filter.category !== "all" && item.category !== filter.category) {
      return false;
    }
    if (filter.color !== "all" && item.color !== filter.color) {
      return false;
    }
    return matchesQuery(item, normalizedQuery);
  });
}

export function countItemsByCategory(items: readonly SetupItem[]): Record<SetupCategoryFilter, number> {
  const counts: Record<SetupCategoryFilter, number> = {
    all: items.length,
    vr: 0,
    audio: 0,
    peripherals: 0,
    compute: 0,
    displays: 0,
    mounts_desk: 0,
    decor: 0,
  };
  for (const item of items) {
    counts[item.category] += 1;
  }
  return counts;
}

export function wrapGalleryIndex(current: number, delta: number, total: number): number {
  const count = Math.trunc(total);
  if (!Number.isFinite(count) || count <= 0) {
    return 0;
  }
  const base = Number.isFinite(current) ? Math.trunc(current) : 0;
  const step = Number.isFinite(delta) ? Math.trunc(delta) : 0;
  const remainder = (((base + step) % count) + count) % count;
  return remainder === 0 ? 0 : remainder;
}

export function findSetupItemById(items: readonly SetupItem[], id: string | null): SetupItem | undefined {
  if (id === null) {
    return undefined;
  }
  return items.find((item) => item.id === id);
}
