import { createTranslator, type Locale } from "./translator";

export function getHubCopy(locale: Locale) {
  const t = createTranslator(locale);
  return {
    copyUrlAria: t("hub.copy_url_aria"),
    copiedSuffix: t("hub.copied_suffix"),
    statusLive: t("hub.status_live"),
    clockAria: t("hub.clock_aria"),
    vibeCozy: t("hub.vibe_cozy"),
    vibeGremlin: t("hub.vibe_gremlin"),
    vibeToggleAria: t("hub.vibe_toggle_aria"),
    toggleSmirk: t("hub.toggle_smirk"),
    toggleNormal: t("hub.toggle_normal"),
    toggleExpressionAria: t("hub.toggle_expression_aria"),
    boopAria: t("hub.boop_aria"),
    boopLabel: t("hub.boop_label"),
    badgesAria: t("hub.badges_aria"),
    askRoll: t("hub.ask_roll"),
    askRollAria: t("hub.ask_roll_aria"),
    onAirSubtitle: t("hub.on_air_subtitle"),
    stickersCompact: t("hub.stickers_compact"),
    loreTitle: t("hub.lore_title"),
    loreSubtitle: t("hub.lore_subtitle"),
    loreTabsAria: t("hub.lore_tabs_aria"),
    showcaseTitle: t("hub.showcase_title"),
    showcaseTabsAria: t("hub.showcase_tabs_aria"),
    showcaseVrchat: t("hub.showcase_vrchat"),
    showcaseMinecraft: t("hub.showcase_minecraft"),
    showcaseOrbitHint: t("hub.showcase_orbit_hint"),
    refPaletteAria: t("hub.ref_palette_aria"),
    refCopySwatchPrefix: t("hub.ref_copy_swatch_prefix"),
    refPreviewLabel: t("hub.ref_preview_label"),
    refOpenAction: t("hub.ref_open_action"),
    refOpenAria: t("hub.ref_open_aria"),
  };
}
