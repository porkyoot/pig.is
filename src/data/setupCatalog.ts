import type { SetupItem } from "../domain/setup";
import { SETUP_ACCESSORY_ITEMS } from "./setupAccessoryItems";
import { SETUP_CORE_ITEMS } from "./setupCoreItems";

export const SETUP_MAP_DAY_SRC = "/images/setup/map/setup-iso-day.webp";
export const SETUP_MAP_NIGHT_SRC = "/images/setup/map/setup-iso-night.webp";

export const SETUP_CATALOG: readonly SetupItem[] = [
  ...SETUP_CORE_ITEMS,
  ...SETUP_ACCESSORY_ITEMS,
];
