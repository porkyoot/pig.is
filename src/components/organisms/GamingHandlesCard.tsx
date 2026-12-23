import { useEffect, useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { GamingPlaystyleTag, GamingProfileItem } from "../../domain/gaming";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { type LocalizedString, t } from "../../stores/uiStore";
import { BrandIcon } from "../atoms/BrandIcon";
import { Button } from "../atoms/Button";
import { Chip } from "../atoms/Chip";
import { Icon } from "../atoms/Icon";
import { IconButton } from "../atoms/IconButton";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "3" });
const textColStyle = css({ display: "flex", flexDirection: "column", gap: "1", minWidth: "0" });
const actionsStyle = css({ display: "inline-flex", alignItems: "center", gap: "1", flexShrink: "0" });
const mutedStyle = css({ color: "onSurfaceVariant", margin: "0" });

const COPY = {
  title: { fr: "gaming_profiles.exe", en: "gaming_profiles.exe" },
  subtitle: { fr: "Pseudos & styles de jeu", en: "Handles & playstyle tags" },
  copyPrefix: { fr: "Copier le pseudo", en: "Copy handle" },
  openPrefix: { fr: "Ouvrir le profil", en: "Open profile" },
  openShort: { fr: "Ouvrir", en: "Open" },
  tagsHeading: { fr: "Style de jeu", en: "Playstyle" },
  copiedPrefix: { fr: "Pseudo copié :", en: "Handle copied:" },
} as const satisfies Record<string, LocalizedString>;

const TOAST_MS = 2400;

function renderProfileIcon(profile: GamingProfileItem) {
  if (profile.brandKey !== undefined) {
    return <BrandIcon brandKey={profile.brandKey} useBrandColor size="md" />;
  }
  return <Icon name={profile.iconName} size="md" filled />;
}

function renderProfileRow(args: {
  readonly profile: GamingProfileItem;
  readonly locale: Locale;
  readonly onCopy: (profile: GamingProfileItem) => void;
}) {
  const { profile, locale, onCopy } = args;
  return (
    <li key={profile.id} className="pig-gaming-profileRow">
      <div className="pig-gaming-profileMain">
        {renderProfileIcon(profile)}
        <div className={textColStyle}>
          <strong className={typography({ role: "title" })}>{profile.platform}</strong>
          <span className={typography({ role: "mono" })}>{profile.handle}</span>
          <p className={`${typography({ role: "label" })} ${mutedStyle}`}>{t(profile.note, locale)}</p>
        </div>
      </div>
      <div className={actionsStyle}>
        <IconButton
          ariaLabel={`${t(COPY.copyPrefix, locale)} ${profile.platform} (${profile.copyValue})`}
          iconName="content_copy"
          variant="tonal"
          onClick={() => onCopy(profile)}
        />
        {profile.url !== undefined && (
          <Button
            label={t(COPY.openShort, locale)}
            ariaLabel={`${t(COPY.openPrefix, locale)} ${profile.platform}`}
            iconName="open_in_new"
            variant="tonal"
            href={profile.url}
            target="_blank"
          />
        )}
      </div>
    </li>
  );
}

function renderPlaystyleSection(tags: readonly GamingPlaystyleTag[], locale: Locale) {
  return (
    <>
      <h3 className={typography({ role: "label" })}>{t(COPY.tagsHeading, locale)}</h3>
      <div className="hub-profile__chipsRow">
        {tags.map((tag) => (
          <Chip key={tag.id} label={t(tag.label, locale)} iconName={tag.iconName} tone={tag.tone} />
        ))}
      </div>
    </>
  );
}

export function GamingHandlesCard({
  profiles,
  playstyleTags,
  initialLocale = "fr",
}: {
  readonly profiles: readonly GamingProfileItem[];
  readonly playstyleTags: readonly GamingPlaystyleTag[];
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (toast === null) {
      return undefined;
    }
    const timer = window.setTimeout(() => setToast(null), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleCopy = (profile: GamingProfileItem) => {
    void copyTextToClipboard(profile.copyValue).then((ok) => {
      if (ok) {
        setToast(`${t(COPY.copiedPrefix, locale)} ${profile.platform} (${profile.copyValue})`);
      }
    });
  };

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="sports_esports"
      tone="secondary"
    >
      <div className={stackStyle}>
        <ul className="pig-gaming-list">
          {profiles.map((profile) => renderProfileRow({ profile, locale, onCopy: handleCopy }))}
        </ul>
        {renderPlaystyleSection(playstyleTags, locale)}
        {toast !== null && (
          <output className="pig-ref-toast" aria-live="polite">
            <Icon name="check_circle" size="sm" filled />
            <span>{toast}</span>
          </output>
        )}
      </div>
    </WindowCard>
  );
}
