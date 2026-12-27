import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { GamingPlaystyleTag, GamingProfileItem } from "../../domain/gaming";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { showSnackbar } from "../../runtime/snackbar";
import { type LocalizedString, t } from "../../stores/uiStore";
import { BrandIcon } from "../atoms/BrandIcon";
import { Chip } from "../atoms/Chip";
import { Icon } from "../atoms/Icon";
import { IconButton } from "../atoms/IconButton";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "3" });
const textColStyle = css({ display: "flex", flexDirection: "column", gap: "1", minWidth: "0" });
const actionsStyle = css({ display: "inline-flex", alignItems: "center", gap: "1", flexShrink: "0" });
const mutedStyle = css({ color: "onSurfaceVariant", margin: "0" });

const COPY = {
  title: { fr: "gaming_profiles.dat", en: "gaming_profiles.dat" },
  subtitle: { fr: "Pseudos & styles de jeu", en: "Handles & playstyle tags" },
  copyPrefix: { fr: "Copier le pseudo", en: "Copy handle" },
  openPrefix: { fr: "Ouvrir le profil", en: "Open profile" },
  openingPrefix: { fr: "Ouverture :", en: "Opening:" },
  tagsHeading: { fr: "Style de jeu", en: "Playstyle" },
  copiedPrefix: { fr: "Pseudo copié :", en: "Handle copied:" },
} as const satisfies Record<string, LocalizedString>;

function renderProfileIcon(profile: GamingProfileItem) {
  if (profile.brandKey !== undefined) {
    return <BrandIcon brandKey={profile.brandKey} useBrandColor decorative size="md" />;
  }
  return <Icon name={profile.iconName} size="md" filled />;
}

function renderProfileRow(args: {
  readonly profile: GamingProfileItem;
  readonly locale: Locale;
  readonly onCopy: (profile: GamingProfileItem) => void;
  readonly onOpen: (profile: GamingProfileItem) => void;
}) {
  const { profile, locale, onCopy, onOpen } = args;
  const copyLabel = `${t(COPY.copyPrefix, locale)} ${profile.platform} (${profile.copyValue})`;
  const openLabel = `${t(COPY.openPrefix, locale)} ${profile.platform}`;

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
          actionKind="copy"
          ariaLabel={copyLabel}
          tooltip={copyLabel}
          tooltipAlign={profile.url === undefined ? "end" : "center"}
          onClick={() => onCopy(profile)}
        />
        {profile.url !== undefined && (
          <IconButton
            actionKind="open"
            ariaLabel={openLabel}
            tooltip={openLabel}
            tooltipAlign="end"
            href={profile.url}
            target="_blank"
            onClick={() => onOpen(profile)}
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

  const handleCopy = (profile: GamingProfileItem) => {
    void copyTextToClipboard(profile.copyValue).then((ok) => {
      if (ok) {
        showSnackbar({
          text: `${t(COPY.copiedPrefix, locale)} ${profile.platform} (${profile.copyValue})`,
          iconName: "content_copy",
          tone: "success",
        });
      }
    });
  };

  const handleOpen = (profile: GamingProfileItem) => {
    showSnackbar({
      text: `${t(COPY.openingPrefix, locale)} ${profile.platform}`,
      iconName: "open_in_new",
      tone: "info",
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
          {profiles.map((profile) =>
            renderProfileRow({ profile, locale, onCopy: handleCopy, onOpen: handleOpen }),
          )}
        </ul>
        {renderPlaystyleSection(playstyleTags, locale)}
      </div>
    </WindowCard>
  );
}
