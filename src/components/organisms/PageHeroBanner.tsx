import type { GamingTone } from "../../domain/gaming";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import type { BrandIconKey } from "../../lib/brandIcons";
import { type LocalizedString, t } from "../../stores/uiStore";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { Badge } from "../atoms/Badge";
import { BrandIcon } from "../atoms/BrandIcon";
import { Icon } from "../atoms/Icon";

export type BannerActionItem = {
  readonly id: string;
  readonly label: LocalizedString;
  readonly tooltip: LocalizedString;
  readonly href: string;
  readonly target?: "_blank" | "_self";
  readonly iconName?: string;
  readonly brandKey?: BrandIconKey;
  readonly tone?: GamingTone;
};

function renderActionGlyph(action: BannerActionItem) {
  if (action.brandKey !== undefined) {
    return <BrandIcon brandKey={action.brandKey} decorative size="sm" />;
  }
  if (action.iconName !== undefined) {
    return <Icon name={action.iconName} size="sm" filled />;
  }
  return null;
}

function renderBannerActions(actions: readonly BannerActionItem[], locale: Locale) {
  return (
    <div className="pig-banner-actions">
      {actions.map((action) => {
        const label = t(action.label, locale);
        const tooltipText = t(action.tooltip, locale);
        const isExternal = action.target === "_blank";
        return (
          <ActionTooltip key={action.id} text={tooltipText} placement="bottom" align="end">
            {(tooltipId) => (
              <a
                href={action.href}
                className="pig-banner-action"
                data-tone={action.tone ?? "primary"}
                aria-label={tooltipText}
                aria-describedby={tooltipId}
                {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {renderActionGlyph(action)}
                <span>{label}</span>
              </a>
            )}
          </ActionTooltip>
        );
      })}
    </div>
  );
}

export function PageHeroBanner({
  title,
  subtitle,
  badgeLabel,
  badgeTone = "accent",
  actions,
  initialLocale = "fr",
}: {
  readonly title: LocalizedString;
  readonly subtitle: LocalizedString;
  readonly badgeLabel?: LocalizedString;
  readonly badgeTone?: GamingTone;
  readonly actions?: readonly BannerActionItem[];
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);

  return (
    <section className="pig-glass-card pig-ref-banner">
      <div>
        <h1 className="pig-ref-banner__title">{t(title, locale)}</h1>
        <p className="pig-ref-banner__subtitle">{t(subtitle, locale)}</p>
      </div>
      {actions !== undefined && actions.length > 0
        ? renderBannerActions(actions, locale)
        : badgeLabel !== undefined && (
            <Badge label={t(badgeLabel, locale)} tone={badgeTone} variant="glass" />
          )}
    </section>
  );
}
