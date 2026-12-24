import { useEffect, useState } from "react";
import { css } from "../../../styled-system/css";
import { OFFICIAL_PALETTE } from "../../config/refSheetCatalog";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { type LocalizedString, t } from "../../stores/uiStore";
import { ColorPaletteStars } from "../atoms/ColorPaletteStars";
import { Icon } from "../atoms/Icon";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "3" });
const toastRowStyle = css({ minHeight: "targetMin", display: "flex", alignItems: "center" });

const COPY = {
  paletteTitle: { fr: "ColorPaletteStars.exe", en: "ColorPaletteStars.exe" },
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

export function RefPaletteCard({ locale }: { readonly locale: Locale }) {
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
          onSelectSwatch={(swatch) => copyHex(swatch.hexLabel)}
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
