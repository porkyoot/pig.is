import { OFFICIAL_PALETTE } from "../../config/refSheetCatalog";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { showSnackbar } from "../../runtime/snackbar";
import { type LocalizedString, t } from "../../stores/uiStore";
import { ColorPaletteStars } from "../atoms/ColorPaletteStars";
import { WindowCard } from "./WindowCard";

const COPY = {
  paletteTitle: { fr: "color_palette.gpl", en: "color_palette.gpl" },
  paletteSubtitle: {
    fr: "7 couleurs officielles — cliquer sur une étoile pour copier le HEX",
    en: "7 official colors — click any star to copy HEX",
  },
  paletteAria: { fr: "Palette officielle des 7 couleurs d'Étoile", en: "Étoile's 7 official colors" },
  copyPrefix: { fr: "Copier", en: "Copy" },
  copiedToast: { fr: "Couleur copiée :", en: "Color copied:" },
} as const satisfies Record<string, LocalizedString>;

function buildPaletteCaptions(locale: Locale): Readonly<Record<string, string>> {
  const entries = OFFICIAL_PALETTE.map((item) => [item.swatchId, t(item.label, locale)] as const);
  return Object.fromEntries(entries);
}

export function RefPaletteCard({ locale }: { readonly locale: Locale }) {
  const captions = buildPaletteCaptions(locale);
  const copyHex = (swatchId: string, hex: string) => {
    const colorName = captions[swatchId];
    const summary = colorName !== undefined ? `${colorName} (${hex})` : hex;
    void copyTextToClipboard(hex).then((ok) => {
      if (ok) {
        showSnackbar({
          text: `${t(COPY.copiedToast, locale)} ${summary}`,
          iconName: "content_copy",
          tone: "success",
        });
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
      <ColorPaletteStars
        ariaLabel={t(COPY.paletteAria, locale)}
        variant="labeled"
        captionById={captions}
        copyPrefix={t(COPY.copyPrefix, locale)}
        onSelectSwatch={(swatch) => copyHex(swatch.id, swatch.hexLabel)}
      />
    </WindowCard>
  );
}
