type SetupCategory = "audio" | "peripherals" | "compute" | "mounts_desk" | "decor";

export type SetupCategoryFilter = "all" | SetupCategory;

type SetupColor = "white" | "pink" | "black";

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
  | "laptop";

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
  | "custom";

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
  "audio",
  "peripherals",
  "compute",
  "mounts_desk",
  "decor",
];

export const SETUP_COLORS: readonly SetupColorFilter[] = ["all", "white", "pink", "black"];

export const DEFAULT_SETUP_FILTER: SetupFilterState = {
  category: "all",
  color: "all",
  query: "",
};

function matchesQuery(item: SetupItem, normalizedQuery: string): boolean {
  if (normalizedQuery.length === 0) {
    return true;
  }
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

export function countItemsByCategory(
  items: readonly SetupItem[],
): Record<SetupCategoryFilter, number> {
  const counts: Record<SetupCategoryFilter, number> = {
    all: items.length,
    audio: 0,
    peripherals: 0,
    compute: 0,
    mounts_desk: 0,
    decor: 0,
  };
  for (const item of items) {
    counts[item.category] += 1;
  }
  return counts;
}

export function wrapGalleryIndex(current: number, delta: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return ((current + delta) % total + total) % total;
}

export function findSetupItemById(
  items: readonly SetupItem[],
  id: string | null,
): SetupItem | undefined {
  if (id === null) {
    return undefined;
  }
  return items.find((item) => item.id === id);
}
