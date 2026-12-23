import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Badge } from "../atoms/Badge";

const COPY = {
  title: {
    fr: "ÉTOILE'S ARCADE & GAMING CORNER",
    en: "ÉTOILE'S ARCADE & GAMING CORNER",
  },
  subtitle: {
    fr: "Avatars 3D interactifs, profils Porc Cute & soirées multi cosmiques",
    en: "Interactive 3D avatars, Porc Cute gaming handles & cosmic co-op nights",
  },
  badge: {
    fr: "Porc Cute",
    en: "Porc Cute",
  },
} as const satisfies Record<string, LocalizedString>;

export function GamingBanner({ initialLocale = "fr" }: { readonly initialLocale?: Locale }) {
  const locale = useHydratedLocale(initialLocale);

  return (
    <section className="pig-glass-card pig-ref-banner">
      <div>
        <h1 className="pig-ref-banner__title">{t(COPY.title, locale)}</h1>
        <p className="pig-ref-banner__subtitle">{t(COPY.subtitle, locale)}</p>
      </div>
      <Badge label={t(COPY.badge, locale)} tone="primary" variant="glass" />
    </section>
  );
}
