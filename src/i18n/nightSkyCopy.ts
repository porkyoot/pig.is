import type { NightSkyFeatureKey } from "../domain/nightSky";
import { createTranslator, type Locale } from "./translator";

export type NightSkyCopy = ReturnType<typeof getNightSkyCopy>;

export function getNightSkyCopy(locale: Locale) {
  const t = createTranslator(locale);
  const featureLabels: Readonly<Record<NightSkyFeatureKey, string>> = {
    nebula: t("night_sky.feature_nebula"),
    aurora: t("night_sky.feature_aurora"),
    stars: t("night_sky.feature_stars"),
    meteors: t("night_sky.feature_meteors"),
    constellations: t("night_sky.feature_constellations"),
    twinkle: t("night_sky.feature_twinkle"),
    parallax: t("night_sky.feature_parallax"),
  };

  return {
    pageTitle: t("night_sky.page_title"),
    pageDescription: t("night_sky.page_description"),
    demoHeading: t("night_sky.demo_heading"),
    demoSubtitle: t("night_sky.demo_subtitle"),
    demoBackHome: t("night_sky.demo_back_home"),
    controlsAria: t("night_sky.controls_aria"),
    controlsTitle: t("night_sky.controls_title"),
    controlsCollapse: t("night_sky.controls_collapse"),
    controlsExpand: t("night_sky.controls_expand"),
    modeLabel: t("night_sky.mode_label"),
    modeNight: t("night_sky.mode_night"),
    modeMorning: t("night_sky.mode_morning"),
    progressLabel: t("night_sky.progress_label"),
    progressReset: t("night_sky.progress_reset"),
    featuresLabel: t("night_sky.features_label"),
    featureLabels,
  };
}
