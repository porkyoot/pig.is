import { css } from "../../../styled-system/css";
import { getFooterCopy } from "../../i18n/footerCopy";
import { getSiteCopy } from "../../i18n/siteCopy";
import { getAlternateLocale, type Locale } from "../../i18n/translator";
import { setLocalePreference, usePreferences } from "../../runtime/browserShell";
import { setLocale } from "../../stores/uiStore";
import { Badge88x31 } from "../atoms/Badge88x31";
import { SplitChip } from "../molecules/SplitChip";

const footerWrapStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "center",
  gap: "3",
  paddingBlock: "3",
});

export function SiteFooter({ initialLocale = "en" }: { readonly initialLocale?: Locale }) {
  const prefs = usePreferences(initialLocale);
  const footerCopy = getFooterCopy(prefs.locale);
  const siteCopy = getSiteCopy(prefs.locale);

  const segments = [
    { id: "notice", label: footerCopy.notice, iconName: "cloud_done" },
    { id: "credits", label: footerCopy.creditsLabel, iconName: "auto_awesome" },
    { id: "collabs", label: footerCopy.collabsStatus, iconName: "handshake" },
    { id: "ref", label: footerCopy.refLink, iconName: "palette", href: "/ref/" },
    { id: "about", label: siteCopy.about, iconName: "info", href: "/about/" },
    {
      id: "locale",
      label: siteCopy.switchLocale,
      iconName: "translate",
      ariaLabel: siteCopy.switchLocaleAria,
      onClick: () => {
        const nextLocale = getAlternateLocale(prefs.locale);
        setLocalePreference(nextLocale);
        setLocale(nextLocale);
      },
    },
  ];

  return (
    <footer className={footerWrapStyle}>
      <SplitChip segments={segments} tone="secondary" ariaLabel={footerCopy.navAria} showDividers />
      <Badge88x31 />
    </footer>
  );
}
