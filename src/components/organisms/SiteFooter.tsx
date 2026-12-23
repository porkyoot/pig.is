import { useState } from "react";
import { css } from "../../../styled-system/css";
import { SITE_CONTENT } from "../../config/siteCatalog";
import { buildIndieBadgeSnippet } from "../../domain/siteContent";
import { getFooterCopy } from "../../i18n/footerCopy";
import { getSiteCopy } from "../../i18n/siteCopy";
import { getAlternateLocale, type Locale } from "../../i18n/translator";
import { copyTextToClipboard, setLocalePreference, usePreferences } from "../../runtime/browserShell";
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
  const [badgeCopied, setBadgeCopied] = useState(false);

  const handleCopyBadge = async () => {
    const snippet = buildIndieBadgeSnippet(SITE_CONTENT.identity.domain, SITE_CONTENT.identity.name);
    const ok = await copyTextToClipboard(snippet);
    if (ok) {
      setBadgeCopied(true);
    }
  };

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
      onClick: () => setLocalePreference(getAlternateLocale(prefs.locale)),
    },
  ];

  return (
    <footer className={footerWrapStyle}>
      <SplitChip segments={segments} tone="secondary" ariaLabel={footerCopy.navAria} showDividers />
      <button
        type="button"
        className="pig-badge-88x31"
        aria-label={footerCopy.badgeCopyAria}
        onClick={() => {
          void handleCopyBadge();
        }}
      >
        {badgeCopied ? footerCopy.badgeCopied : footerCopy.badgeLabel}
      </button>
    </footer>
  );
}
