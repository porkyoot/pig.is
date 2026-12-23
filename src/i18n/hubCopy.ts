import { createTranslator, type Locale } from "./translator";

function readControlCopy(t: ReturnType<typeof createTranslator>) {
  return {
    controlsAria: t("hub.controls_aria"),
    copyUrlAria: t("hub.copy_url_aria"),
    copiedSuffix: t("hub.copied_suffix"),
    statusLive: t("hub.status_live"),
    statusOffline: t("hub.status_offline"),
    clockAria: t("hub.clock_aria"),
    langToggleAria: t("hub.lang_toggle_aria"),
    vibeCozy: "Cozy",
    vibeGremlin: "Gremlin",
    vibeToggleAria: t("hub.vibe_toggle_aria"),
    portraitNormalAlt: t("hub.portrait_normal_alt"),
    portraitSmirkAlt: t("hub.portrait_smirk_alt"),
    toggleSmirk: "Smirk",
    toggleNormal: t("hub.toggle_normal"),
    toggleExpressionAria: t("hub.toggle_expression_aria"),
    boopAria: t("hub.boop_aria"),
    boopLabel: "boops",
    badgesAria: t("hub.badges_aria"),
    askRoll: t("hub.ask_roll"),
    askRollAria: t("hub.ask_roll_aria"),
  };
}

function readSectionCopy(t: ReturnType<typeof createTranslator>) {
  return {
    onAirTitle: "On Air",
    communityTitle: t("hub.community_title"),
    stickersCompact: "+ Stickers",
    socialsTitle: t("hub.socials_title"),
    loreTitle: t("hub.lore_title"),
    loreTabsAria: t("hub.lore_tabs_aria"),
    loreTabBricoles: t("hub.lore_tab_bricoles"),
    loreTabScience: t("hub.lore_tab_science"),
    loreTabPlaylist: t("hub.lore_tab_playlist"),
    loreTabLikesDislikes: t("hub.lore_tab_likes_dislikes"),
    showcaseTitle: t("hub.showcase_title"),
    showcaseTabsAria: t("hub.showcase_tabs_aria"),
    showcaseVrchat: "VRChat 3D",
    showcaseMinecraft: "Minecraft 3D",
    showcasePoseIdle: "Idle",
    showcasePoseGargoyle: "Gargoyle",
    showcasePoseAria: t("hub.showcase_pose_aria"),
    showcaseActivate: t("hub.showcase_activate"),
    showcaseDeactivate: t("hub.showcase_deactivate"),
    showcasePreviewBadge: t("hub.showcase_preview_badge"),
    showcaseActiveBadge: t("hub.showcase_active_badge"),
    showcaseOrbitHint: t("hub.showcase_orbit_hint"),
    showcaseOrbitLeft: t("hub.showcase_orbit_left"),
    showcaseOrbitRight: t("hub.showcase_orbit_right"),
    showcaseOrbitReset: t("hub.showcase_orbit_reset"),
    showcaseVrchatEngine: t("hub.showcase_vrchat_engine"),
    showcaseMinecraftEngine: t("hub.showcase_minecraft_engine"),
    refPaletteAria: t("hub.ref_palette_aria"),
    refCopySwatchPrefix: t("hub.ref_copy_swatch_prefix"),
    refPreviewLabel: t("hub.ref_preview_label"),
    refOpenAction: t("hub.ref_open_action"),
    refOpenAria: t("hub.ref_open_aria"),
    hardwareTitle: t("hub.hardware_title"),
    hardwareTabsAria: t("hub.hardware_tabs_aria"),
    hardwarePhotoSlot: t("hub.hardware_photo_slot"),
  };
}

export function getHubCopy(locale: Locale) {
  const t = createTranslator(locale);
  return {
    ...readControlCopy(t),
    ...readSectionCopy(t),
  };
}
