import { useStore } from "@nanostores/react";
import { type ReactNode, useEffect, useState } from "react";
import { css } from "../../../styled-system/css";
import { OFFICIAL_PALETTE, REF_BANNER_COPY } from "../../config/refSheetCatalog";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { $locale, initUiStore, type LocalizedString, t } from "../../stores/uiStore";
import { Badge } from "../atoms/Badge";
import { ColorPaletteStars } from "../atoms/ColorPaletteStars";
import { Icon } from "../atoms/Icon";
import { RefTurnaroundViewer } from "../molecules/RefTurnaroundViewer";
import { ExpressionsGridCard } from "./ExpressionsGridCard";
import { FanartCreditsCard } from "./FanartCreditsCard";
import { MarkingsAndAccessoriesCard } from "./MarkingsAndAccessoriesCard";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "3" });
const toastRowStyle = css({ minHeight: "targetMin", display: "flex", alignItems: "center" });

const COPY = {
  turnaroundTitle: { fr: "RefTurnaroundViewer.exe", en: "RefTurnaroundViewer.exe" },
  paletteTitle: { fr: "ColorPaletteStars.exe", en: "ColorPaletteStars.exe" },
  turnaroundSubtitle: {
    fr: "Vues Face, Profil, Dos & Gargoyle · Zoom & annotations",
    en: "Front, Side, Back & Gargoyle views · Zoom & annotations",
  },
  paletteSubtitle: {
    fr: "7 couleurs officielles — cliquer sur une étoile pour copier le HEX",
    en: "7 official colors — click any star to copy HEX",
  },
  paletteAria: { fr: "Palette officielle des 7 couleurs d'Étoile", en: "Étoile's 7 official colors" },
  copyPrefix: { fr: "Copier", en: "Copy" },
  copiedToast: { fr: "Couleur HEX copiée :", en: "HEX color copied:" },
} as const satisfies Record<string, LocalizedString>;

const TOAST_MS = 2400;

function buildPaletteCaptions(locale: Locale): Readonly<Record<string, string>> {
  const entries = OFFICIAL_PALETTE.map((item) => [item.swatchId, t(item.label, locale)] as const);
  return Object.fromEntries(entries);
}

function useCopiedHexState() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  useEffect(() => {
    if (copiedHex === null) {
      return undefined;
    }
    const timer = window.setTimeout(() => setCopiedHex(null), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [copiedHex]);
  const copyHex = (hex: string) => {
    void copyTextToClipboard(hex).then((ok) => {
      if (ok) {
        setCopiedHex(hex);
      }
    });
  };
  return { copiedHex, copyHex };
}

function renderPaletteWindow(args: {
  readonly locale: Locale;
  readonly copiedHex: string | null;
  readonly onCopyHex: (hex: string) => void;
}) {
  const { locale, copiedHex, onCopyHex } = args;
  return (
    <WindowCard
      title={t(COPY.paletteTitle, locale)}
      subtitle={t(COPY.paletteSubtitle, locale)}
      iconName="palette"
      tone="accent"
    >
      <div className={stackStyle}>
        <ColorPaletteStars
          ariaLabel={t(COPY.paletteAria, locale)}
          variant="labeled"
          captionById={buildPaletteCaptions(locale)}
          copyPrefix={t(COPY.copyPrefix, locale)}
          copiedHex={copiedHex}
          onSelectSwatch={(swatch) => onCopyHex(swatch.hexLabel)}
        />
        {copiedHex !== null && (
          <div className={toastRowStyle}>
            <output className="pig-ref-toast" aria-live="polite">
              <Icon name="check_circle" size="sm" filled />
              <span>{`${t(COPY.copiedToast, locale)} ${copiedHex}`}</span>
            </output>
          </div>
        )}
      </div>
    </WindowCard>
  );
}

export function CharacterRefSheet({
  initialLocale = "fr",
  children,
}: {
  readonly initialLocale?: Locale;
  readonly children?: ReactNode;
}) {
  const storeLocale = useStore($locale);
  const [hydrated, setHydrated] = useState(false);
  const { copiedHex, copyHex } = useCopiedHexState();

  useEffect(() => {
    initUiStore();
    setHydrated(true);
  }, []);

  const locale: Locale = hydrated ? storeLocale : initialLocale;

  return (
    <div className="pig-ref-shell">
      <section className="pig-glass-card pig-ref-banner">
        <div>
          <h1 className="pig-ref-banner__title">{REF_BANNER_COPY.title}</h1>
          <p className="pig-ref-banner__subtitle">{t(REF_BANNER_COPY.subtitle, locale)}</p>
        </div>
        <Badge label="#EtoileArt" tone="accent" variant="glass" />
      </section>

      <div className="pig-ref-grid">
        <div className="pig-ref-col">
          <WindowCard
            title={t(COPY.turnaroundTitle, locale)}
            subtitle={t(COPY.turnaroundSubtitle, locale)}
            iconName="accessibility_new"
            tone="primary"
          >
            <RefTurnaroundViewer locale={locale} />
          </WindowCard>
          <ExpressionsGridCard locale={locale} />
        </div>

        <div className="pig-ref-col">
          {renderPaletteWindow({ locale, copiedHex, onCopyHex: copyHex })}
          {children}
          <MarkingsAndAccessoriesCard locale={locale} />
          <FanartCreditsCard locale={locale} />
        </div>
      </div>
    </div>
  );
}
