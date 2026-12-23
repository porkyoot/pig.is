import { useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import { FANART_GUIDELINES, REF_CREDITS } from "../../config/refSheetCatalog";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Button } from "../atoms/Button";
import { Chip } from "../atoms/Chip";
import { Icon } from "../atoms/Icon";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "4" });
const ruleListStyle = css({
  margin: "0",
  padding: "0",
  listStyle: "none",
  display: "flex",
  flexDirection: "column",
  gap: "3",
});
const ruleRowStyle = css({ display: "flex", alignItems: "flex-start", gap: "2" });
const creditCardStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "2",
  padding: "3",
  borderRadius: "large",
  backgroundColor: "surfaceContainerLow",
});

const COPY = {
  title: { fr: "Règles Fanart & Crédits", en: "Fanart Guidelines & Credits" },
  subtitle: { fr: "Pour les artistes & la communauté", en: "For artists & the community" },
  rulesHeading: { fr: "Règles Fanart", en: "Fanart Rules" },
  creditsHeading: { fr: "Crédits 3D & Hybridation", en: "3D & Hybridization Credits" },
  baseLabel: { fr: "Base Avatar 3D", en: "3D Base Avatar" },
  boothCta: { fr: "Voir sur Booth", en: "View on Booth" },
  diyHeading: { fr: "Modélisation, Hybridation & Rigging", en: "Modeling, Hybridization & Rigging" },
  copyTagAria: { fr: "Copier le tag de partage", en: "Copy sharing handle" },
  copiedSuffix: { fr: "copié !", en: "copied!" },
} as const satisfies Record<string, LocalizedString>;

function renderCreditsSection(locale: Locale, resolvedBoothUrl: string) {
  return (
    <>
      <h3 className={typography({ role: "title" })}>{t(COPY.creditsHeading, locale)}</h3>
      <div className={creditCardStyle}>
        <span className={typography({ role: "label" })}>{t(COPY.baseLabel, locale)}</span>
        <strong className={typography({ role: "title" })}>{REF_CREDITS.baseAvatarName}</strong>
        <div>
          <Button
            label={t(COPY.boothCta, locale)}
            ariaLabel={`${t(COPY.boothCta, locale)} — ${REF_CREDITS.baseAvatarName}`}
            variant="candy"
            iconName="open_in_new"
            href={resolvedBoothUrl}
            target="_blank"
          />
        </div>
      </div>
      <div className={creditCardStyle}>
        <span className={typography({ role: "label" })}>{t(COPY.diyHeading, locale)}</span>
        <p className={typography({ role: "body" })}>{t(REF_CREDITS.diyCredit, locale)}</p>
      </div>
    </>
  );
}

export function FanartCreditsCard({
  locale,
  boothUrl,
}: {
  readonly locale: Locale;
  readonly boothUrl?: string;
}) {
  const [copiedHandle, setCopiedHandle] = useState(false);
  const envBooth = import.meta.env.PUBLIC_BOOTH_AVATAR_URL as string | undefined;
  const resolvedBoothUrl = boothUrl ?? envBooth ?? REF_CREDITS.defaultBoothUrl;

  const handleCopyMention = () => {
    void copyTextToClipboard("@porkyoot").then((ok) => {
      if (ok) {
        setCopiedHandle(true);
      }
    });
  };

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="verified_user"
      tone="tertiary"
    >
      <div className={stackStyle}>
        <h3 className={typography({ role: "title" })}>{t(COPY.rulesHeading, locale)}</h3>
        <ul className={ruleListStyle}>
          {FANART_GUIDELINES.map((rule) => (
            <li key={rule.id} className={ruleRowStyle}>
              <Icon name={rule.iconName} size="sm" filled />
              <span className={typography({ role: "body" })}>{t(rule.text, locale)}</span>
            </li>
          ))}
        </ul>
        <div className="hub-profile__chipsRow">
          <Chip
            label={copiedHandle ? `@porkyoot ${t(COPY.copiedSuffix, locale)}` : "@porkyoot"}
            iconName="content_copy"
            tone="primary"
            ariaLabel={t(COPY.copyTagAria, locale)}
            onClick={handleCopyMention}
          />
          <Chip label="#EtoileArt" iconName="tag" tone="accent" />
        </div>
        {renderCreditsSection(locale, resolvedBoothUrl)}
      </div>
    </WindowCard>
  );
}
