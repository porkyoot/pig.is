import { useState } from "react";
import { css } from "../../../styled-system/css";
import { SITE_CONTENT } from "../../config/siteCatalog";
import { pickLocalized, pickLocalizedList } from "../../domain/siteContent";
import { getRefCopy, type RefCopy } from "../../i18n/refCopy";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard, usePreferences } from "../../runtime/browserShell";
import { Badge } from "../atoms/Badge";
import { BentoDecorator } from "../atoms/BentoDecorator";
import { Button } from "../atoms/Button";
import { Chip } from "../atoms/Chip";
import { ColorPaletteStars } from "../atoms/ColorPaletteStars";
import { RefTurnaroundViewer } from "../molecules/RefTurnaroundViewer";
import { WindowCard } from "./WindowCard";

const stackStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "4",
});

const heroHeaderStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "4",
  padding: "6",
});

const h1Style = css({
  margin: "0",
  textStyle: "displayEmphasized",
  color: "onSurface",
});

const subStyle = css({
  margin: "0",
  textStyle: "body",
  color: "onSurfaceVariant",
});

const controlsBarStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "3",
});

const rulesListStyle = css({
  margin: "0",
  paddingInlineStart: "5",
  display: "flex",
  flexDirection: "column",
  gap: "2",
  textStyle: "body",
  color: "onSurface",
});

const sectionTitleStyle = css({
  margin: "0",
  textStyle: "titleEmphasized",
  color: "onSurface",
});

function renderPaletteAndConstellations(args: {
  readonly locale: Locale;
  readonly copy: RefCopy;
  readonly copiedHex: string | null;
  readonly onCopyHex: (hexLabel: string) => void;
}) {
  const refData = SITE_CONTENT.characterRef;
  return (
    <>
      <WindowCard title={args.copy.paletteTitle} iconName="palette" tone="accent">
        <div className={stackStyle}>
          <p className={subStyle}>{args.copy.paletteSubtitle}</p>
          <ColorPaletteStars
            ariaLabel={args.copy.paletteTitle}
            variant="labeled"
            copyPrefix={args.copy.copySwatchPrefix}
            copiedHex={args.copiedHex}
            onSelectSwatch={(swatch) => args.onCopyHex(swatch.hexLabel)}
          />
          <BentoDecorator flow="chips" gap="sm" ariaLabel={args.copy.paletteTitle}>
            {refData.palette.map((swatch) => (
              <Chip
                key={swatch.id}
                label={`${pickLocalized(swatch.label, args.locale)} (${swatch.hex})`}
                tone="accent"
                iconName="star"
              />
            ))}
          </BentoDecorator>
        </div>
      </WindowCard>

      <WindowCard title={args.copy.constellationsTitle} iconName="auto_awesome" tone="secondary">
        <div className={stackStyle}>
          <p className={subStyle}>{args.copy.constellationsSubtitle}</p>
          <BentoDecorator flow="chips" gap="sm" ariaLabel={args.copy.constellationsTitle}>
            {refData.constellations.map((zone) => (
              <Chip
                key={zone.id}
                label={`${pickLocalized(zone.name, args.locale)} — ${pickLocalized(zone.detail, args.locale)}`}
                tone="secondary"
                iconName="flare"
              />
            ))}
          </BentoDecorator>
        </div>
      </WindowCard>
    </>
  );
}

function renderBoundariesAndCredits(locale: Locale, copy: RefCopy) {
  const refData = SITE_CONTENT.characterRef;
  return (
    <WindowCard title={copy.boundariesTitle} iconName="verified_user" tone="tertiary">
      <div className={stackStyle}>
        <h3 className={sectionTitleStyle}>{copy.rulesHeading}</h3>
        <ul className={rulesListStyle}>
          {pickLocalizedList(refData.fanartRules, locale).map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <h3 className={sectionTitleStyle}>{copy.creditsHeading}</h3>
        <BentoDecorator flow="chips" gap="sm" ariaLabel={copy.creditsHeading}>
          {refData.artistCredits.map((credit) => {
            const roleLabel = pickLocalized(credit.role, locale);
            const detail = credit.artistName ?? pickLocalized(credit.placeholder, locale);
            return credit.artistUrl !== null ? (
              <Button
                key={credit.id}
                label={`${roleLabel}: ${detail}`}
                ariaLabel={`${copy.creditOpen}: ${detail}`}
                variant="tonal"
                href={credit.artistUrl}
                target="_blank"
              />
            ) : (
              <Chip key={credit.id} label={`${roleLabel}: ${detail}`} tone="primary" iconName="brush" />
            );
          })}
        </BentoDecorator>
      </div>
    </WindowCard>
  );
}

export function CharacterRefSheet({ initialLocale = "en" }: { readonly initialLocale?: Locale }) {
  const prefs = usePreferences(initialLocale);
  const activeLocale = prefs.locale;
  const copy = getRefCopy(activeLocale);
  const refData = SITE_CONTENT.characterRef;
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const handleCopyHex = async (hexLabel: string) => {
    const ok = await copyTextToClipboard(hexLabel);
    if (ok) {
      setCopiedHex(hexLabel);
    }
  };

  return (
    <div className="pig-ref-grid">
      <section className={`pig-glass-card pig-ref-span-full ${heroHeaderStyle}`}>
        <div>
          <h1 className={`pig-display ${h1Style}`}>{copy.pageTitle}</h1>
          <p className={subStyle}>{copy.pageSubtitle}</p>
        </div>
        <div className={controlsBarStyle}>
          <Badge label={refData.fanartTag} tone="accent" variant="glass" />
          <Button
            label={copy.backHub}
            ariaLabel={copy.backHub}
            variant="candy"
            iconName="arrow_back"
            href="/"
          />
        </div>
      </section>

      <div className="pig-ref-span-full">
        <RefTurnaroundViewer locale={activeLocale} copy={copy} />
      </div>

      {renderPaletteAndConstellations({
        locale: activeLocale,
        copy,
        copiedHex,
        onCopyHex: (hexLabel) => {
          void handleCopyHex(hexLabel);
        },
      })}

      <div className="pig-ref-span-full">{renderBoundariesAndCredits(activeLocale, copy)}</div>
    </div>
  );
}
