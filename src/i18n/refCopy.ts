import { createTranslator, type Locale } from "./translator";

export type RefCopy = ReturnType<typeof getRefCopy>;

export function getRefCopy(locale: Locale) {
  const t = createTranslator(locale);
  return {
    pageTitle: t("ref.page_title"),
    pageSubtitle: t("ref.page_subtitle"),
    backHub: t("ref.back_hub"),
    viewerTitle: t("ref.viewer_title"),
    posesAria: t("ref.poses_aria"),
    focusAria: t("ref.focus_aria"),
    focusFull: t("ref.focus_full"),
    focusSmirk: t("ref.focus_smirk"),
    focusBelly: t("ref.focus_belly"),
    focusTail: t("ref.focus_tail"),
    focusBellyDesc: t("ref.focus_belly_desc"),
    focusTailDesc: t("ref.focus_tail_desc"),
    zoomAria: t("ref.zoom_aria"),
    paletteTitle: t("ref.palette_title"),
    paletteSubtitle: t("ref.palette_subtitle"),
    constellationsTitle: t("ref.constellations_title"),
    constellationsSubtitle: t("ref.constellations_subtitle"),
    boundariesTitle: t("ref.boundaries_title"),
    rulesHeading: t("ref.rules_heading"),
    creditsHeading: t("ref.credits_heading"),
    creditOpen: t("ref.credit_open"),
    copySwatchPrefix: t("hub.ref_copy_swatch_prefix"),
  };
}
