import { M3eShape } from "@m3e/react/shape";
import { useStore } from "@nanostores/react";
import { useEffect, useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import { HUB_PROFILE_DATA, type ProfileChipItem } from "../../config/hubProfile";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { $locale, initUiStore, t } from "../../stores/uiStore";
import { parseCuteEmojiText } from "../../tokens/emojiPack";
import { Card } from "../atoms/Card";
import { Chip } from "../atoms/Chip";
import { EmojiGlyph } from "../atoms/EmojiGlyph";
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

function renderChipLeading(item: ProfileChipItem) {
  return (
    <span className="pig-emoji-pair" aria-hidden="true">
      {item.emojis.map((emoji) => (
        <EmojiGlyph key={`${item.id}-${emoji}`} emoji={emoji} size="sm" />
      ))}
    </span>
  );
}

function renderChipGroup(items: readonly ProfileChipItem[], locale: Locale) {
  return (
    <div className="hub-profile__chipsRow">
      {items.map((item) => (
        <Chip
          key={item.id}
          label={t(item.label, locale)}
          leading={renderChipLeading(item)}
          tone={item.tone}
        />
      ))}
    </div>
  );
}

function renderCuteBio(text: string) {
  const segments = parseCuteEmojiText(text);
  return (
    <p className={`${bioStyle} hub-profile__bio`}>
      {segments.map((seg) =>
        seg.kind === "emoji" ? (
          <EmojiGlyph key={seg.key} emoji={seg.id} size="sm" />
        ) : (
          <span key={seg.key}>{seg.value}</span>
        ),
      )}
    </p>
  );
}

function renderProfileHeader(args: {
  readonly locale: Locale;
  readonly copiedHandle: boolean;
  readonly onCopyHandle: () => void;
}) {
  const { locale, copiedHandle, onCopyHandle } = args;
  const suffix = t(HUB_PROFILE_DATA.copiedLabel, locale);
  const handleLabel = copiedHandle ? `${HUB_PROFILE_DATA.handle} ${suffix}` : HUB_PROFILE_DATA.handle;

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
          onClick={onCopyHandle}
        />
      </div>
    </div>
  );
}

function renderProfileVisual(locale: Locale) {
  return (
    <div className="hub-profile__visualRow">
      <div className="hub-profile__cookieWrap">
        <M3eShape name="9-sided-cookie" className="hub-profile__cookieShape">
          <img
            src={HUB_PROFILE_DATA.portraitSrc}
            alt={t(HUB_PROFILE_DATA.portraitAlt, locale)}
            className="hub-profile__cookieImg"
            width={160}
            height={160}
          />
        </M3eShape>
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
  const [copiedHandle, setCopiedHandle] = useState(false);

  useEffect(() => {
    initUiStore();
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!copiedHandle) {
      return undefined;
    }
    const timer = window.setTimeout(() => setCopiedHandle(false), COPY_RESET_MS);
    return () => window.clearTimeout(timer);
  }, [copiedHandle]);

  const activeLocale: Locale = hydrated ? storeLocale : (locale ?? storeLocale);

  const handleCopy = () => {
    void copyTextToClipboard(HUB_PROFILE_DATA.handle).then((ok) => {
      if (ok) {
        setCopiedHandle(true);
      }
    });
  };

  return (
    <Card variant="glass" ariaLabelledBy="profile-hero-title">
      <div className={cardBodyStyle}>
        {renderProfileHeader({ locale: activeLocale, copiedHandle, onCopyHandle: handleCopy })}
        {renderProfileVisual(activeLocale)}
        {renderChipGroup(HUB_PROFILE_DATA.pronounBadges, activeLocale)}
        {renderChipGroup(HUB_PROFILE_DATA.identityBadges, activeLocale)}
        {renderCuteBio(t(HUB_PROFILE_DATA.bio, activeLocale))}
      </div>
    </Card>
  );
}
