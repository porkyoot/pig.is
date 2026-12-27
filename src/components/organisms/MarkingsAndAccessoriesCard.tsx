import { MARKINGS_AND_ACCESSORIES } from "../../config/refExpressionsCatalog";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { CelestialConstellationSphere } from "../molecules/CelestialConstellationSphere";
import { WindowCard } from "./WindowCard";

const SKY_ITEMS = MARKINGS_AND_ACCESSORIES.filter(
  (item) => item.category === "constellation" || item.id === "belly-star",
);

const COPY = {
  title: { fr: "constellations.dat", en: "constellations.dat" },
  subtitle: {
    fr: "Voûte céleste · 6 constellations & étoile ventrale — cliquer pour copier/enregistrer",
    en: "Celestial sky sphere · 6 constellations & belly star — click to copy or save",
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
