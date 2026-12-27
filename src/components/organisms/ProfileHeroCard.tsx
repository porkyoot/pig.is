import { M3eShape } from "@m3e/react/shape";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import { HUB_PROFILE_DATA, type ProfileChipItem } from "../../config/hubProfile";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { showSnackbar } from "../../runtime/snackbar";
import { t } from "../../stores/uiStore";
import { parseCuteEmojiText } from "../../tokens/emojiPack";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { Card } from "../atoms/Card";
import { Chip } from "../atoms/Chip";
import { EmojiGlyph } from "../atoms/EmojiGlyph";
import { SnoutButton } from "../molecules/SnoutButton";

const cardBodyStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "3",
  padding: "5",
});

const bioStyle = typography({ role: "body" });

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

function renderProfileHero(args: { readonly locale: Locale; readonly onCopyHandle: () => void }) {
  const { locale, onCopyHandle } = args;
  const copyAria = t(HUB_PROFILE_DATA.copyHandleAria, locale);

  return (
    <div className="hub-profile__heroBlock">
      <h1 id="profile-hero-title" className="hub-profile__etoileHeading">
        <span className="hub-profile__etoileTitle">{HUB_PROFILE_DATA.name}</span>
        <span className="hub-profile__etoileStar" aria-hidden="true">
          {"\u{1F31F}"}
        </span>
      </h1>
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
      <div className="hub-profile__handleRow">
        <ActionTooltip text={copyAria}>
          <Chip
            label={HUB_PROFILE_DATA.handle}
            tone="primary"
            iconName="content_copy"
            ariaLabel={copyAria}
            onClick={onCopyHandle}
          />
        </ActionTooltip>
      </div>
    </div>
  );
}

export function ProfileHeroCard({ locale = "fr" }: { readonly locale?: Locale }) {
  const activeLocale = useHydratedLocale(locale);

  const handleCopy = () => {
    void copyTextToClipboard(HUB_PROFILE_DATA.handle).then((ok) => {
      if (ok) {
        showSnackbar({
          text: `${HUB_PROFILE_DATA.handle} ${t(HUB_PROFILE_DATA.copiedLabel, activeLocale)}`,
          iconName: "content_copy",
          tone: "success",
        });
      }
    });
  };

  return (
    <Card variant="glass" ariaLabelledBy="profile-hero-title">
      <div className={cardBodyStyle}>
        {renderProfileHero({ locale: activeLocale, onCopyHandle: handleCopy })}
        {renderChipGroup(HUB_PROFILE_DATA.pronounBadges, activeLocale)}
        {renderChipGroup(HUB_PROFILE_DATA.identityBadges, activeLocale)}
        {renderCuteBio(t(HUB_PROFILE_DATA.bio, activeLocale))}
      </div>
    </Card>
  );
}
