import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import { FANART_GUIDELINES, REF_CREDITS } from "../../config/refSheetCatalog";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { ActionPill } from "../atoms/ActionPill";
import { Badge } from "../atoms/Badge";
import { Icon } from "../atoms/Icon";
import { IconButton } from "../atoms/IconButton";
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
const BLUESKY_PROFILE_URL = "https://bsky.app/profile/porkyoot.bsky.social";
const BLUESKY_HASHTAG_URL = "https://bsky.app/hashtag/etoileart";
const HANDLE_LABEL = "@porkyoot";
const HASHTAG_LABEL = "#etoileart";
const BASE_AVATAR_IMAGE = "/images/etoile/portrait-cutepose.png";

const COPY = {
  title: { fr: "fanart_rules.md", en: "fanart_rules.md" },
  subtitle: { fr: "Règles fanart & crédits 3D / artistes", en: "Fanart guidelines & 3D / artist credits" },
  sfwBadge: { fr: "SFW", en: "SFW" },
  rulesHeading: { fr: "Règles Fanart", en: "Fanart Rules" },
  creditsHeading: { fr: "Crédits 3D & Hybridation", en: "3D & Hybridization Credits" },
  baseLabel: { fr: "Base Avatar Japonais (Booth)", en: "Japanese Base Avatar (Booth)" },
  baseBadge: { fr: "Avatar Japonais", en: "Japanese Avatar" },
  baseAvatarAlt: {
    fr: "Rendu principal de l'avatar 3D Étoile basé sur AmaamaDaifukuDragons v1.0.3",
    en: "Main 3D render of Étoile's avatar based on AmaamaDaifukuDragons v1.0.3",
  },
  boothCta: { fr: "Voir sur Booth", en: "View on Booth" },
  diyHeading: { fr: "Modèles & Modifs 3D Fait Maison (DIY)", en: "Homemade (DIY) 3D Models & Mods" },
  diyBadge: { fr: "Fait Maison · Vibecode", en: "Homemade · Vibecode" },
  openHandleAria: {
    fr: "Ouvrir le profil Bluesky @porkyoot",
    en: "Open @porkyoot Bluesky profile",
  },
  openHashtagAria: {
    fr: "Ouvrir le hashtag #etoileart sur Bluesky",
    en: "Open #etoileart hashtag on Bluesky",
  },
} as const satisfies Record<string, LocalizedString>;

function renderBaseAvatarCard(locale: Locale, resolvedBoothUrl: string) {
  const boothLabel = t(COPY.boothCta, locale);
  return (
    <div className="pig-ref-creditCard">
      <div className="pig-ref-creditCard__body">
        <div className="pig-ref-creditCard__thumb">
          <img
            src={BASE_AVATAR_IMAGE}
            alt={t(COPY.baseAvatarAlt, locale)}
            width={96}
            height={96}
            loading="lazy"
            decoding="async"
            className="pig-ref-creditCard__img"
          />
        </div>
        <div className="pig-ref-creditCard__info">
          <div className="pig-ref-creditCard__meta">
            <span className={typography({ role: "label" })}>{t(COPY.baseLabel, locale)}</span>
            <Badge label={t(COPY.baseBadge, locale)} tone="primary" variant="glass" />
          </div>
          <strong className={typography({ role: "title" })}>{REF_CREDITS.baseAvatarName}</strong>
        </div>
      </div>
      <div className="pig-card-footer-actions">
        <IconButton
          actionKind="open"
          ariaLabel={`${boothLabel} — ${REF_CREDITS.baseAvatarName}`}
          tooltip={boothLabel}
          tooltipAlign="end"
          href={resolvedBoothUrl}
          target="_blank"
        />
      </div>
    </div>
  );
}

function renderCreditsSection(locale: Locale, resolvedBoothUrl: string) {
  return (
    <>
      <h3 className={`${typography({ role: "title" })} pig-ref-fanartHeading`}>
        <Icon name="deployed_code" size="sm" filled />
        <span>{t(COPY.creditsHeading, locale)}</span>
      </h3>
      {renderBaseAvatarCard(locale, resolvedBoothUrl)}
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
  readonly openHandleAria: string;
  readonly openHashtagAria: string;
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
      <div className="pig-card-footer-actions">
        <ActionPill
          actionKind="open"
          label={HASHTAG_LABEL}
          ariaLabel={args.openHashtagAria}
          brandKey="bluesky"
          href={BLUESKY_HASHTAG_URL}
          target="_blank"
        />
        <ActionPill
          actionKind="open"
          label={HANDLE_LABEL}
          ariaLabel={args.openHandleAria}
          tooltipAlign="end"
          brandKey="bluesky"
          href={BLUESKY_PROFILE_URL}
          target="_blank"
        />
      </div>
    </>
  );
}

function renderTrailingHandle(args: { readonly sfwLabel: string; readonly openHandleAria: string }) {
  return (
    <>
      <Badge label={args.sfwLabel} tone="accent" variant="glass" />
      <ActionPill
        actionKind="open"
        label={HANDLE_LABEL}
        ariaLabel={args.openHandleAria}
        tooltipPlacement="bottom"
        tooltipAlign="end"
        brandKey="bluesky"
        href={BLUESKY_PROFILE_URL}
        target="_blank"
      />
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
  const openHandleAria = t(COPY.openHandleAria, locale);

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="verified_user"
      tone="tertiary"
      trailing={renderTrailingHandle({ sfwLabel: t(COPY.sfwBadge, locale), openHandleAria })}
    >
      <div className={stackStyle}>
        {renderRulesSection({
          locale,
          openHandleAria,
          openHashtagAria: t(COPY.openHashtagAria, locale),
        })}
        {renderCreditsSection(locale, resolvedBoothUrl)}
      </div>
    </WindowCard>
  );
}
