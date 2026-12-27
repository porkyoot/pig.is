import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import { FANART_GUIDELINES, REF_CREDITS } from "../../config/refSheetCatalog";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { showSnackbar } from "../../runtime/snackbar";
import { type LocalizedString, t } from "../../stores/uiStore";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { Badge } from "../atoms/Badge";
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

const RULE_TONES = ["pink", "gold", "cyan"] as const;

const COPY = {
  title: { fr: "fanart_rules.md", en: "fanart_rules.md" },
  subtitle: { fr: "Règles fanart & crédits 3D / artistes", en: "Fanart guidelines & 3D / artist credits" },
  sfwBadge: { fr: "SFW · #EtoileArt", en: "SFW · #EtoileArt" },
  rulesHeading: { fr: "Règles Fanart", en: "Fanart Rules" },
  creditsHeading: { fr: "Crédits 3D & Hybridation", en: "3D & Hybridization Credits" },
  baseLabel: { fr: "Base Avatar Japonais (Booth)", en: "Japanese Base Avatar (Booth)" },
  baseBadge: { fr: "Avatar Japonais", en: "Japanese Avatar" },
  boothCta: { fr: "Voir sur Booth", en: "View on Booth" },
  diyHeading: { fr: "Modèles & Modifs 3D Fait Maison (DIY)", en: "Homemade (DIY) 3D Models & Mods" },
  diyBadge: { fr: "Fait Maison · Vibecode", en: "Homemade · Vibecode" },
  copyHandleAria: { fr: "Copier le pseudo de partage @porkyoot", en: "Copy sharing handle @porkyoot" },
  copyHashtagAria: { fr: "Copier le hashtag fanart #EtoileArt", en: "Copy fanart hashtag #EtoileArt" },
  copiedSuffix: { fr: "copié !", en: "copied!" },
} as const satisfies Record<string, LocalizedString>;

function renderCreditsSection(locale: Locale, resolvedBoothUrl: string) {
  return (
    <>
      <h3 className={`${typography({ role: "title" })} pig-ref-fanartHeading`}>
        <Icon name="deployed_code" size="sm" filled />
        <span>{t(COPY.creditsHeading, locale)}</span>
      </h3>
      <div className="pig-ref-creditCard">
        <div className="pig-ref-creditCard__meta">
          <span className={typography({ role: "label" })}>{t(COPY.baseLabel, locale)}</span>
          <Badge label={t(COPY.baseBadge, locale)} tone="primary" variant="glass" />
        </div>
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
      <div className="pig-ref-creditCard pig-ref-creditCard--diy">
        <div className="pig-ref-creditCard__meta">
          <span className={typography({ role: "label" })}>{t(COPY.diyHeading, locale)}</span>
          <Badge label={t(COPY.diyBadge, locale)} tone="tertiary" variant="glass" />
        </div>
        <p className={typography({ role: "body" })}>{t(REF_CREDITS.diyCredit, locale)}</p>
      </div>
    </>
  );
}

function renderRulesSection(args: {
  readonly locale: Locale;
  readonly copyHandleAria: string;
  readonly copyHashtagAria: string;
  readonly onCopyText: (value: string) => void;
}) {
  return (
    <>
      <h3 className={`${typography({ role: "title" })} pig-ref-fanartHeading`}>
        <Icon name="palette" size="sm" filled />
        <span>{t(COPY.rulesHeading, args.locale)}</span>
      </h3>
      <ul className={ruleListStyle}>
        {FANART_GUIDELINES.map((rule, index) => (
          <li key={rule.id} className="pig-ref-fanartRule" data-tone={RULE_TONES[index % RULE_TONES.length]}>
            <span className="pig-ref-fanartRule__icon" aria-hidden="true">
              <Icon name={rule.iconName} size="sm" filled />
            </span>
            <span className={typography({ role: "body" })}>{t(rule.text, args.locale)}</span>
          </li>
        ))}
      </ul>
      <div className="hub-profile__chipsRow">
        <ActionTooltip text={args.copyHandleAria}>
          <Chip
            label="@porkyoot"
            iconName="content_copy"
            tone="primary"
            ariaLabel={args.copyHandleAria}
            onClick={() => args.onCopyText("@porkyoot")}
          />
        </ActionTooltip>
        <ActionTooltip text={args.copyHashtagAria}>
          <Chip
            label="#EtoileArt"
            iconName="auto_awesome"
            tone="accent"
            ariaLabel={args.copyHashtagAria}
            onClick={() => args.onCopyText("#EtoileArt")}
          />
        </ActionTooltip>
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
  const envBooth = import.meta.env.PUBLIC_BOOTH_AVATAR_URL as string | undefined;
  const resolvedBoothUrl = boothUrl ?? envBooth ?? REF_CREDITS.defaultBoothUrl;

  const handleCopyText = (value: string) => {
    void copyTextToClipboard(value).then((ok) => {
      if (ok) {
        showSnackbar({
          text: `${value} ${t(COPY.copiedSuffix, locale)}`,
          iconName: "content_copy",
          tone: "success",
        });
      }
    });
  };

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="verified_user"
      tone="tertiary"
      trailing={<Badge label={t(COPY.sfwBadge, locale)} tone="accent" variant="glass" />}
    >
      <div className={stackStyle}>
        {renderRulesSection({
          locale,
          copyHandleAria: t(COPY.copyHandleAria, locale),
          copyHashtagAria: t(COPY.copyHashtagAria, locale),
          onCopyText: handleCopyText,
        })}
        {renderCreditsSection(locale, resolvedBoothUrl)}
      </div>
    </WindowCard>
  );
}
