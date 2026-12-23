import { useState } from "react";
import { css } from "../../../styled-system/css";
import { getLocalizedSiteMeta, SITE_CONTENT } from "../../config/siteCatalog";
import { pickRandomIndex } from "../../domain/hub";
import { getHubCopy } from "../../i18n/hubCopy";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard, usePreferences } from "../../runtime/browserShell";
import { Badge, type BadgeTone } from "../atoms/Badge";
import { BentoDecorator } from "../atoms/BentoDecorator";
import { Button } from "../atoms/Button";
import { Card } from "../atoms/Card";
import { Chip } from "../atoms/Chip";
import { Icon } from "../atoms/Icon";
import { SnoutButton } from "../molecules/SnoutButton";

const cardBodyStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "5",
  padding: "6",
});

const heroRowStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "5",
});

const avatarColumnStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "2",
});

const textColumnStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "3",
  flex: "1",
  minWidth: "0",
});

const nameRowStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "3",
});

const headingStyle = css({
  margin: "0",
  textStyle: "displayEmphasized",
  color: "onSurface",
});

const bioStyle = css({
  margin: "0",
  textStyle: "body",
  color: "onSurface",
});

const scheduleStyle = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "2",
  margin: "0",
  textStyle: "label",
  color: "onSurfaceVariant",
});

const topicBoxStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "3",
  padding: "3",
  borderRadius: "large",
  backgroundColor: "surfaceContainerLow",
});

const topicTextStyle = css({
  margin: "0",
  textStyle: "labelEmphasized",
  color: "onSurface",
});

const BADGE_TONES: readonly BadgeTone[] = [
  "primary",
  "secondary",
  "accent",
  "tertiary",
  "secondary",
  "primary",
];

function renderIdentityBadges(locale: Locale, badgesAria: string) {
  return (
    <BentoDecorator flow="chips" gap="sm" ariaLabel={badgesAria}>
      {SITE_CONTENT.identity.badges.map((badge, idx) => (
        <Badge
          key={badge.id}
          tone={BADGE_TONES[idx] ?? "surface"}
          variant="glass"
          leading={<span aria-hidden="true">{badge.emoji}</span>}
          label={badge.label[locale]}
        />
      ))}
    </BentoDecorator>
  );
}

function renderHeroMainRow(args: {
  readonly locale: Locale;
  readonly smirkActive: boolean;
  readonly handleCopyLabel: string;
  readonly onToggleSmirk: () => void;
  readonly onCopyUrl: () => void;
}) {
  const meta = getLocalizedSiteMeta(args.locale);
  const copy = getHubCopy(args.locale);

  return (
    <div className={heroRowStyle}>
      <div className={avatarColumnStyle}>
        <SnoutButton boopAriaLabel={copy.boopAria} boopLabel={copy.boopLabel} />
        <Chip
          label={args.smirkActive ? copy.toggleSmirk : copy.toggleNormal}
          selected={args.smirkActive}
          tone="tertiary"
          iconName={args.smirkActive ? "mood" : "sentiment_satisfied"}
          ariaLabel={copy.toggleExpressionAria}
          onClick={args.onToggleSmirk}
        />
      </div>
      <div className={textColumnStyle}>
        <div className={nameRowStyle}>
          <h1 id="profile-hero-title" className={`pig-display ${headingStyle}`}>
            {meta.name}
          </h1>
          <Chip
            label={args.handleCopyLabel}
            tone="primary"
            iconName="content_copy"
            ariaLabel={copy.copyUrlAria}
            onClick={args.onCopyUrl}
          />
        </div>
        {renderIdentityBadges(args.locale, copy.badgesAria)}
        <p className={bioStyle}>{meta.mediumBio}</p>
        <p className={scheduleStyle}>
          <Icon name="notifications_active" size="sm" filled />
          <span>{meta.streamSchedule}</span>
        </p>
      </div>
    </div>
  );
}

function renderAskTopicBar(args: {
  readonly title: string;
  readonly currentTopic: string;
  readonly rollLabel: string;
  readonly rollAria: string;
  readonly onRoll: () => void;
}) {
  return (
    <div className={topicBoxStyle}>
      <div>
        <Badge label={args.title} tone="accent" variant="glass" />
        <p className={topicTextStyle} role="status" aria-live="polite">
          {args.currentTopic}
        </p>
      </div>
      <Button
        label={args.rollLabel}
        ariaLabel={args.rollAria}
        variant="candy"
        iconName="casino"
        onClick={args.onRoll}
      />
    </div>
  );
}

export function ProfileHeroCard({ locale = "en" }: { readonly locale?: Locale }) {
  const prefs = usePreferences(locale);
  const activeLocale = prefs.locale;
  const meta = getLocalizedSiteMeta(activeLocale);
  const copy = getHubCopy(activeLocale);
  const [smirkActive, setSmirkActive] = useState(false);
  const [urlCopied, setUrlCopied] = useState(false);
  const [topicIdx, setTopicIdx] = useState(0);

  const topics = meta.askMeAboutTopics;
  const currentTopic = topics[topicIdx] ?? topics[0] ?? "";
  const handleCopyLabel = urlCopied
    ? `${meta.domain} ${copy.copiedSuffix}`
    : `${meta.handle} · ${meta.domain}`;

  const handleCopyUrl = async () => {
    const ok = await copyTextToClipboard(`https://${meta.domain} (${meta.handle})`);
    if (ok) {
      setUrlCopied(true);
    }
  };

  return (
    <Card variant="glass" ariaLabelledBy="profile-hero-title">
      <div className={cardBodyStyle}>
        {renderHeroMainRow({
          locale: activeLocale,
          smirkActive,
          handleCopyLabel,
          onToggleSmirk: () => setSmirkActive((prev) => !prev),
          onCopyUrl: () => {
            void handleCopyUrl();
          },
        })}
        {renderAskTopicBar({
          title: meta.askMeAboutTitle,
          currentTopic,
          rollLabel: copy.askRoll,
          rollAria: copy.askRollAria,
          onRoll: () => setTopicIdx((prev) => pickRandomIndex(topics.length, prev, Math.random())),
        })}
      </div>
    </Card>
  );
}
