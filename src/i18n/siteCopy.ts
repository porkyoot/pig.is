import { createTranslator, type Locale } from "./translator";

export function getSiteCopy(locale: Locale) {
  const t = createTranslator(locale);
  return {
    logoAlt: t("site.logo_alt"),
    navLabel: t("nav.label"),
    startAria: t("nav.start_aria"),
    skipToContent: t("nav.skip_to_content"),
    home: t("nav.home"),
    ref: t("nav.ref"),
    setup: t("nav.setup"),
    about: t("nav.about"),
    switchLocale: t("nav.switch_locale"),
    switchLocaleAria: t("nav.switch_locale_aria"),
    toggleToDark: t("theme.toggle_to_dark"),
    toggleToLight: t("theme.toggle_to_light"),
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
    categoryVr: t("setup.category_vr"),
    categoryAudio: t("setup.category_audio"),
    categoryPeripherals: t("setup.category_peripherals"),
    categoryCompute: t("setup.category_compute"),
    categoryDisplays: t("setup.category_displays"),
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
    specsHeading: t("setup.specs_heading"),
    emptyTitle: t("setup.empty_title"),
    emptyDescription: t("setup.empty_description"),
    resetFilters: t("setup.reset_filters"),
    mapAlt: t("setup.map_alt"),
    hotspotPrefix: t("setup.hotspot_prefix"),
    fxLabel: t("setup.fx_label"),
    fxToggleAria: t("setup.fx_toggle_aria"),
    legendHeading: t("setup.legend_heading"),
    legendHint: t("setup.legend_hint"),
    summaryTabsAria: t("setup.summary_tabs_aria"),
  };
}
