import type { GamingTone } from "../../domain/gaming";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Badge } from "../atoms/Badge";

export function PageHeroBanner({
  title,
  subtitle,
  badgeLabel,
  badgeTone = "accent",
  initialLocale = "fr",
}: {
  readonly title: LocalizedString;
  readonly subtitle: LocalizedString;
  readonly badgeLabel?: LocalizedString;
  readonly badgeTone?: GamingTone;
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);

  return (
    <section className="pig-glass-card pig-ref-banner">
      <div>
        <h1 className="pig-ref-banner__title">{t(title, locale)}</h1>
        <p className="pig-ref-banner__subtitle">{t(subtitle, locale)}</p>
      </div>
      {badgeLabel !== undefined && <Badge label={t(badgeLabel, locale)} tone={badgeTone} variant="glass" />}
    </section>
  );
}
