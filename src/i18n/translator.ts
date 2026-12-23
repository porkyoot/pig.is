import enMessages from "../../locales/en.json";
import frMessages from "../../locales/fr.json";

export type Locale = "en" | "fr";

export const SITE_NAME = "pig.is";
export const LOCALES: readonly Locale[] = ["en", "fr"];
export const DEFAULT_LOCALE: Locale = "en";

type Messages = typeof enMessages;

type LeafKey<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends Record<string, unknown>
    ? LeafKey<T[K], `${Prefix}${K}.`>
    : `${Prefix}${K}`;
}[keyof T & string];

type MessageKey = LeafKey<Messages>;

const CATALOGS: Record<Locale, Messages> = {
  en: enMessages,
  fr: frMessages,
};

export function isLocale(value: string): value is Locale {
  return value === "en" || value === "fr";
}

export function getAlternateLocale(locale: Locale): Locale {
  return locale === "en" ? "fr" : "en";
}

function readNestedValue(record: Record<string, unknown>, segments: readonly string[]): string | undefined {
  let current: unknown = record;
  for (const segment of segments) {
    if (typeof current !== "object" || current === null || !(segment in current)) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[segment];
  }
  return typeof current === "string" ? current : undefined;
}

export function translate(locale: Locale, key: MessageKey): string {
  const segments = key.split(".");
  const primary = readNestedValue(CATALOGS[locale], segments);
  if (primary !== undefined) {
    return primary;
  }
  const fallback = readNestedValue(CATALOGS[DEFAULT_LOCALE], segments);
  return fallback ?? key;
}

export function createTranslator(locale: Locale): (key: MessageKey) => string {
  return (key: MessageKey) => translate(locale, key);
}

export function getSiteCopy(locale: Locale) {
  const t = createTranslator(locale);
  return {
    tagline: t("site.tagline"),
    logoAlt: t("site.logo_alt"),
    navLabel: t("nav.label"),
    skipToContent: t("nav.skip_to_content"),
    home: t("nav.home"),
    about: t("nav.about"),
    switchLocale: t("nav.switch_locale"),
    switchLocaleAria: t("nav.switch_locale_aria"),
    darkLabel: t("theme.dark_label"),
    lightLabel: t("theme.light_label"),
    toggleToDark: t("theme.toggle_to_dark"),
    toggleToLight: t("theme.toggle_to_light"),
    footerNotice: t("footer.notice"),
    notFoundTitle: t("not_found.title"),
    notFoundDescription: t("not_found.description"),
    notFoundBackHome: t("not_found.back_home"),
  };
}

export type SetupCopy = ReturnType<typeof getSetupCopy>;

export function getSetupCopy(locale: Locale) {
  const t = createTranslator(locale);
  return {
    heading: t("setup.heading"),
    subheading: t("setup.subheading"),
    searchLabel: t("setup.search_label"),
    searchPlaceholder: t("setup.search_placeholder"),
    clearSearch: t("setup.clear_search"),
    viewGrid: t("setup.view_grid"),
    viewMap: t("setup.view_map"),
    viewModeAria: t("setup.view_mode_aria"),
    categoryFilterAria: t("setup.category_filter_aria"),
    colorFilterAria: t("setup.color_filter_aria"),
    categoryAll: t("setup.category_all"),
    categoryAudio: t("setup.category_audio"),
    categoryPeripherals: t("setup.category_peripherals"),
    categoryCompute: t("setup.category_compute"),
    categoryMountsDesk: t("setup.category_mounts_desk"),
    categoryDecor: t("setup.category_decor"),
    colorAll: t("setup.color_all"),
    colorWhite: t("setup.color_white"),
    colorPink: t("setup.color_pink"),
    colorBlack: t("setup.color_black"),
    inspectItem: t("setup.inspect_item"),
    openProduct: t("setup.open_product"),
    closeDialog: t("setup.close_dialog"),
    closeToast: t("setup.close_toast"),
    prevAngle: t("setup.prev_angle"),
    nextAngle: t("setup.next_angle"),
    selectAngle: t("setup.select_angle"),
    specsHeading: t("setup.specs_heading"),
    emptyTitle: t("setup.empty_title"),
    emptyDescription: t("setup.empty_description"),
    resetFilters: t("setup.reset_filters"),
    mapAlt: t("setup.map_alt"),
    hotspotPrefix: t("setup.hotspot_prefix"),
    itemsCountLabel: t("setup.items_count_label"),
    fxLabel: t("setup.fx_label"),
    fxToggleAria: t("setup.fx_toggle_aria"),
    legendHeading: t("setup.legend_heading"),
    legendHint: t("setup.legend_hint"),
    toggleThemeAria: t("theme.toggle_to_dark"),
  };
}

export function switchLocalePath(pathname: string, targetLocale: Locale): string {
  const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const segments = normalized.split("/").filter((part) => part.length > 0);
  const firstSegment = segments[0];
  const rest = firstSegment !== undefined && isLocale(firstSegment) ? segments.slice(1) : segments;
  if (rest.length === 0) {
    return `/${targetLocale}/`;
  }
  return `/${targetLocale}/${rest.join("/")}/`;
}
