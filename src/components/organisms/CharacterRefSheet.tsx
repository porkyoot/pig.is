import type { ReactNode } from "react";
import { REF_BANNER_COPY } from "../../config/refSheetCatalog";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Badge } from "../atoms/Badge";
import { RefTurnaroundViewer } from "../molecules/RefTurnaroundViewer";
import { ExpressionsGridCard } from "./ExpressionsGridCard";
import { FanartCreditsCard } from "./FanartCreditsCard";
import { MarkingsAndAccessoriesCard } from "./MarkingsAndAccessoriesCard";
import { PawpadsAccessoriesCard } from "./PawpadsAccessoriesCard";
import { RefPaletteCard } from "./RefPaletteCard";
import { WindowCard } from "./WindowCard";

const COPY = {
  turnaroundTitle: { fr: "RefTurnaroundViewer.exe", en: "RefTurnaroundViewer.exe" },
  turnaroundSubtitle: {
    fr: "Vues Face, Profil, Dos & Gargoyle · Annotations interactives",
    en: "Front, Side, Back & Gargoyle views · Interactive annotations",
  },
} as const satisfies Record<string, LocalizedString>;

function renderSecondaryBentoRows(locale: Locale) {
  return (
    <>
      <div className="pig-ref-bentoMid">
        <div className="pig-ref-bentoCell">
          <ExpressionsGridCard locale={locale} />
        </div>
        <div className="pig-ref-bentoCell">
          <MarkingsAndAccessoriesCard locale={locale} />
        </div>
      </div>
      <div className="pig-ref-bentoBot">
        <div className="pig-ref-bentoCell">
          <PawpadsAccessoriesCard locale={locale} />
        </div>
        <div className="pig-ref-bentoCell">
          <FanartCreditsCard locale={locale} />
        </div>
      </div>
    </>
  );
}

export function CharacterRefSheet({
  initialLocale = "fr",
  children,
}: {
  readonly initialLocale?: Locale;
  readonly children?: ReactNode;
}) {
  const locale = useHydratedLocale(initialLocale);

  return (
    <div className="pig-ref-shell">
      <section className="pig-glass-card pig-ref-banner">
        <div>
          <h1 className="pig-ref-banner__title">{REF_BANNER_COPY.title}</h1>
          <p className="pig-ref-banner__subtitle">{t(REF_BANNER_COPY.subtitle, locale)}</p>
        </div>
        <Badge label="#EtoileArt" tone="accent" variant="glass" />
      </section>

      <div className="pig-ref-bentoTop">
        <div className="pig-ref-bentoCell">
          <WindowCard
            title={t(COPY.turnaroundTitle, locale)}
            subtitle={t(COPY.turnaroundSubtitle, locale)}
            iconName="accessibility_new"
            tone="primary"
          >
            <RefTurnaroundViewer locale={locale} />
          </WindowCard>
        </div>
        <div className="pig-ref-col">
          <RefPaletteCard locale={locale} />
          {children}
        </div>
      </div>

      {renderSecondaryBentoRows(locale)}
    </div>
  );
}
