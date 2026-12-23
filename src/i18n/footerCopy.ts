import { createTranslator, type Locale } from "./translator";

export function getFooterCopy(locale: Locale) {
  const t = createTranslator(locale);
  return {
    notice: t("footer.notice"),
    navAria: t("footer.nav_aria"),
    creditsLabel: t("footer.credits_label"),
    collabsStatus: t("footer.collabs_status"),
    refLink: t("footer.ref_link"),
    badgeLabel: t("footer.badge_label"),
    badgeCopyAria: t("footer.badge_copy_aria"),
    badgeCopied: t("footer.badge_copied"),
  };
}
