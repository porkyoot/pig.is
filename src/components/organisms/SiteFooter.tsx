import { css } from "../../../styled-system/css";
import { getFooterCopy } from "../../i18n/footerCopy";
import type { Locale } from "../../i18n/translator";
import { usePreferences } from "../../runtime/browserShell";
import { Badge88x31 } from "../atoms/Badge88x31";
import { FancyBorder } from "../atoms/FancyBorder";
import { SplitChip, type SplitChipSegment } from "../molecules/SplitChip";

const FOOTER_META = {
  domain: "pig.is",
  name: "Étoile",
  handle: "@porkyoot",
  copyright: "© 2026",
} as const;

const footerWrapStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "center",
  gap: "3",
  paddingBlock: "3",
});

function renderAuthorLink() {
  return (
    <a href="/about/" className="pig-footer-chip__link">
      <span className="pig-footer-chip__yellow">{FOOTER_META.name}</span>
      <span className="pig-footer-chip__blue">{FOOTER_META.handle}</span>
    </a>
  );
}

export function SiteFooter({ initialLocale = "en" }: { readonly initialLocale?: Locale }) {
  const prefs = usePreferences(initialLocale);
  const footerCopy = getFooterCopy(prefs.locale);

  const segments: readonly SplitChipSegment[] = [
    {
      id: "domain",
      content: (
        <a href="/" className="pig-footer-chip__link pig-footer-chip__pink">
          {FOOTER_META.domain}
        </a>
      ),
    },
    { id: "author", content: renderAuthorLink() },
    {
      id: "copyright",
      content: <span className="pig-footer-chip__green">{FOOTER_META.copyright}</span>,
    },
    { id: "badge", content: <Badge88x31 /> },
  ];

  return (
    <footer className={footerWrapStyle}>
      <FancyBorder
        radius="full"
        display="inline"
        dropGlow
        thickness="thick"
        speed="normal"
        colors={["primary", "secondary", "tertiary"]}
      >
        <div className="pig-footer-chip">
          <SplitChip segments={segments} tone="surface" ariaLabel={footerCopy.navAria} showDividers />
        </div>
      </FancyBorder>
    </footer>
  );
}
