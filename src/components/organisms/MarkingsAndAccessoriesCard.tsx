import { MARKINGS_AND_ACCESSORIES } from "../../config/refExpressionsCatalog";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { CelestialConstellationSphere } from "../molecules/CelestialConstellationSphere";
import { WindowCard } from "./WindowCard";

const SKY_ITEMS = MARKINGS_AND_ACCESSORIES.filter(
  (item) => item.category === "constellation" || item.id === "belly-star",
);

const COPY = {
  title: { fr: "Voûte Céleste & Constellations", en: "Celestial Sky Sphere & Constellations" },
  subtitle: {
    fr: "6 constellations corporelles + étoile ventrale au cœur de la galaxie · Cliquer pour copier/enregistrer",
    en: "6 body constellations + belly star in the spiral galaxy · Click to copy or save",
  },
} as const satisfies Record<string, LocalizedString>;

export function MarkingsAndAccessoriesCard({ locale }: { readonly locale: Locale }) {
  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="auto_awesome"
      tone="secondary"
    >
      <CelestialConstellationSphere items={SKY_ITEMS} locale={locale} />
    </WindowCard>
  );
}
