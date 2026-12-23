import { useStore } from "@nanostores/react";
import { useEffect, useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import { HUB_PROFILE_DATA, type ProfileChipItem } from "../../config/hubProfile";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { $locale, initUiStore, t } from "../../stores/uiStore";
import { Card } from "../atoms/Card";
import { Chip } from "../atoms/Chip";
import { SnoutButton } from "../molecules/SnoutButton";

const cardBodyStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "4",
  padding: "5",
});

const headerRowStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
});

const bioStyle = typography({ role: "body" });

const COPY_RESET_MS = 2200;

function renderChipGroup(items: readonly ProfileChipItem[], locale: Locale) {
  return (
    <div className="hub-profile__chipsRow">
      {items.map((item) => (
        <Chip key={item.id} label={t(item.label, locale)} iconName={item.iconName} tone={item.tone} />
      ))}
    </div>
  );
}

function renderProfileHeader(args: {
  readonly locale: Locale;
  readonly copiedKey: "handle" | "domain" | null;
  readonly onCopy: (kind: "handle" | "domain", value: string) => void;
}) {
  const { locale, copiedKey, onCopy } = args;
  const suffix = t(HUB_PROFILE_DATA.copiedLabel, locale);
  const handleLabel =
    copiedKey === "handle" ? `${HUB_PROFILE_DATA.handle} ${suffix}` : HUB_PROFILE_DATA.handle;
  const domainLabel =
    copiedKey === "domain" ? `${HUB_PROFILE_DATA.domain} ${suffix}` : HUB_PROFILE_DATA.domain;

  return (
    <div className={headerRowStyle}>
      <h1
        id="profile-hero-title"
        className={`${typography({ role: "displayRainbow" })} hub-profile__etoileTitle`}
      >
        {HUB_PROFILE_DATA.name}
      </h1>
      <div className="hub-profile__chipsRow">
        <Chip
          label={handleLabel}
          tone="primary"
          iconName="content_copy"
          ariaLabel={t(HUB_PROFILE_DATA.copyHandleAria, locale)}
          onClick={() => onCopy("handle", HUB_PROFILE_DATA.handle)}
        />
        <Chip
          label={domainLabel}
          tone="secondary"
          iconName="content_copy"
          ariaLabel={t(HUB_PROFILE_DATA.copyDomainAria, locale)}
          onClick={() => onCopy("domain", HUB_PROFILE_DATA.domain)}
        />
      </div>
    </div>
  );
}

function renderProfileVisual(locale: Locale) {
  return (
    <div className="hub-profile__visualRow">
      <div className="hub-profile__portraitFrame">
        <img
          src={HUB_PROFILE_DATA.portraitSrc}
          alt={t(HUB_PROFILE_DATA.portraitAlt, locale)}
          className="hub-profile__portraitImg"
          width={152}
          height={152}
        />
      </div>
      <SnoutButton
        boopAriaLabel={t(HUB_PROFILE_DATA.snoutAria, locale)}
        boopLabel={t(HUB_PROFILE_DATA.snoutCountUnit, locale)}
        ctaLabel={t(HUB_PROFILE_DATA.snoutCta, locale)}
      />
    </div>
  );
}

export function ProfileHeroCard({ locale }: { readonly locale?: Locale }) {
  const storeLocale = useStore($locale);
  const [hydrated, setHydrated] = useState(false);
  const [copiedKey, setCopiedKey] = useState<"handle" | "domain" | null>(null);

  useEffect(() => {
    initUiStore();
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (copiedKey === null) {
      return undefined;
    }
    const timer = window.setTimeout(() => setCopiedKey(null), COPY_RESET_MS);
    return () => window.clearTimeout(timer);
  }, [copiedKey]);

  const activeLocale: Locale = hydrated ? storeLocale : (locale ?? storeLocale);

  const handleCopy = (kind: "handle" | "domain", value: string) => {
    void copyTextToClipboard(value).then((ok) => {
      if (ok) {
        setCopiedKey(kind);
      }
    });
  };

  return (
    <Card variant="glass" ariaLabelledBy="profile-hero-title">
      <div className={cardBodyStyle}>
        {renderProfileHeader({ locale: activeLocale, copiedKey, onCopy: handleCopy })}
        {renderProfileVisual(activeLocale)}
        {renderChipGroup(HUB_PROFILE_DATA.pronounBadges, activeLocale)}
        {renderChipGroup(HUB_PROFILE_DATA.identityBadges, activeLocale)}
        <p className={bioStyle}>{t(HUB_PROFILE_DATA.bio, activeLocale)}</p>
      </div>
    </Card>
  );
}
