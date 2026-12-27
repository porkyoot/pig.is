import type { ReactNode } from "react";
import { buildRefsheetFilename, REF_BANNER_COPY, REF_EXPORT_DOWNLOADS } from "../../config/refSheetCatalog";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { showSnackbar } from "../../runtime/snackbar";
import { type LocalizedString, t } from "../../stores/uiStore";
import { ActionPill } from "../atoms/ActionPill";
import { Button } from "../atoms/Button";
import { RefTurnaroundViewer } from "../molecules/RefTurnaroundViewer";
import { ExpressionsGridCard } from "./ExpressionsGridCard";
import { FanartCreditsCard } from "./FanartCreditsCard";
import { MarkingsAndAccessoriesCard } from "./MarkingsAndAccessoriesCard";
import { PawpadsAccessoriesCard } from "./PawpadsAccessoriesCard";
import { RefPaletteCard } from "./RefPaletteCard";
import { WindowCard } from "./WindowCard";

const COPY = {
  turnaroundTitle: { fr: "ref_turnaround.map", en: "ref_turnaround.map" },
  turnaroundSubtitle: {
    fr: "Vues Face, Profil, Dos & Gargoyle · Annotations interactives",
    en: "Front, Side, Back & Gargoyle views · Interactive annotations",
  },
  dlPngLabel: { fr: "PNG 4K", en: "PNG 4K" },
  dlPngAria: {
    fr: "Télécharger la Ref Sheet artiste en PNG 4K (16:9)",
    en: "Download artist Ref Sheet as 4K PNG (16:9)",
  },
  dlPdfLabel: { fr: "PDF", en: "PDF" },
  dlPdfAria: {
    fr: "Télécharger la Ref Sheet artiste en PDF vectoriel (16:9)",
    en: "Download artist Ref Sheet as vector PDF (16:9)",
  },
  dlToast: {
    fr: "Téléchargement de la Ref Sheet lancé",
    en: "Ref Sheet download started",
  },
  openHashtagAria: {
    fr: "Ouvrir le hashtag #etoileart sur Bluesky",
    en: "Open #etoileart hashtag on Bluesky",
  },
} as const satisfies Record<string, LocalizedString>;

const BLUESKY_HASHTAG_URL = "https://bsky.app/hashtag/etoileart";
const FANART_HASHTAG = "#etoileart";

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

function renderBannerActions(locale: Locale) {
  const downloads = REF_EXPORT_DOWNLOADS[locale];
  const notifyDownload = (format: string) => {
    showSnackbar({
      text: `${t(COPY.dlToast, locale)} (${format})`,
      iconName: "download",
      tone: "success",
    });
  };

  return (
    <div className="pig-ref-banner__actions">
      <Button
        label={t(COPY.dlPngLabel, locale)}
        ariaLabel={t(COPY.dlPngAria, locale)}
        tooltip={t(COPY.dlPngAria, locale)}
        iconName="image"
        variant="candy"
        href={downloads.png}
        download={buildRefsheetFilename(locale, "png")}
        onClick={() => notifyDownload("PNG 4K")}
      />
      <Button
        label={t(COPY.dlPdfLabel, locale)}
        ariaLabel={t(COPY.dlPdfAria, locale)}
        tooltip={t(COPY.dlPdfAria, locale)}
        iconName="picture_as_pdf"
        variant="tonal"
        href={downloads.pdf}
        download={buildRefsheetFilename(locale, "pdf")}
        onClick={() => notifyDownload("PDF")}
      />
      <ActionPill
        actionKind="open"
        label={FANART_HASHTAG}
        ariaLabel={t(COPY.openHashtagAria, locale)}
        tooltipPlacement="bottom"
        tooltipAlign="end"
        brandKey="bluesky"
        href={BLUESKY_HASHTAG_URL}
        target="_blank"
      />
    </div>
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
        {renderBannerActions(locale)}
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
