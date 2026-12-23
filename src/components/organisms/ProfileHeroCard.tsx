import { css } from "../../../styled-system/css";
import { SITE_CONTENT, getLocalizedSiteMeta } from "../../data/siteContent";
import { getHubCopy } from "../../i18n/hubCopy";
import type { Locale } from "../../i18n/translator";
import { Badge, type BadgeTone } from "../atoms/Badge";
import { BentoDecorator } from "../atoms/BentoDecorator";
import { Card } from "../atoms/Card";
import { Icon } from "../atoms/Icon";
import { SnoutButton } from "../molecules/SnoutButton";

const cardBodyStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "6",
  padding: "6",
});

const heroRowStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "6",
});

const textColumnStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "4",
  flex: "1",
});

const nameRowStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "baseline",
  gap: "3",
});

const headingStyle = css({
  margin: "0",
  textStyle: "displayEmphasized",
  color: "onSurface",
});

const handleStyle = css({
  fontFamily: "mono",
  textStyle: "labelEmphasized",
  color: "primary",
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

const BADGE_TONES: readonly BadgeTone[] = [
  "primary",
  "secondary",
  "accent",
  "tertiary",
  "secondary",
  "primary",
];

export function ProfileHeroCard({ locale = "fr" }: { readonly locale?: Locale }) {
  const meta = getLocalizedSiteMeta(locale);
  const copy = getHubCopy(locale);

  return (
    <Card variant="glass" ariaLabelledBy="profile-hero-title">
      <div className={cardBodyStyle}>
        <div className={heroRowStyle}>
          <SnoutButton boopAriaLabel={copy.boopAria} boopLabel={copy.boopLabel} />
          <div className={textColumnStyle}>
            <div className={nameRowStyle}>
              <h1 id="profile-hero-title" className={`pig-display ${headingStyle}`}>
                {meta.name}
              </h1>
              <span className={`pig-mono ${handleStyle}`}>{meta.handle}</span>
            </div>
            <BentoDecorator flow="chips" gap="sm" ariaLabel={copy.badgesAria}>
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
            <p className={bioStyle}>{meta.mediumBio}</p>
            <p className={scheduleStyle}>
              <Icon name="notifications_active" size="sm" filled />
              <span>{meta.streamSchedule}</span>
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
